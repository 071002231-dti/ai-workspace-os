import { useState, useRef, useEffect } from "react";
import { invoke as tauriInvoke } from "@tauri-apps/api/core";
import { useAIProviderStore } from "@/stores/aiProviderStore";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { useArtifactStore } from "@/stores/artifactStore";
import { useTerminalStore } from "@/stores/terminalStore";
import { Button } from "@/components/ui/Button";
import { type ChatMessage } from "@/lib/tauri";
import { Send, Loader2, Bot, User, AlertCircle, LogOut, RefreshCw, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WorkflowPhase } from "@/types";

const PHASE_ORDER: WorkflowPhase[] = ["discuss", "plan", "execute", "verify", "ship"];

function nextPhaseAfter(phase: WorkflowPhase): WorkflowPhase | null {
  const idx = PHASE_ORDER.indexOf(phase);
  return idx >= 0 && idx < PHASE_ORDER.length - 1 ? PHASE_ORDER[idx + 1] : null;
}

interface Message extends ChatMessage {
  id: string;
  timestamp: string;
}

const END_SESSION_PROMPT = `Summarize this conversation into a concise session summary for STATE.md.

Format exactly:
## Session Summary
[2-3 sentences describing what was discussed and decided]

## Phase
[current phase name]

## Key Decisions
- [decision 1]
- [decision 2]

## Next Actions
- [action 1]
- [action 2]

## Open Questions
- [question if any, or "none"]

Be brief. This summary will be injected as context in the next session.`;

export function ChatPanel() {
  const { invoke, isLoading, isConfigured, error, clearError } = useAIProviderStore();
  const { currentWorkspace, currentPhase, setCurrentPhase } = useWorkspaceStore();
  const { artifacts, saveArtifact, loadArtifacts } = useArtifactStore();
  const { addEntry } = useTerminalStore();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isEndingSession, setIsEndingSession] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load conversation + context when workspace or phase changes
  useEffect(() => {
    if (!currentWorkspace) return;
    setMessages([]);
    loadConversationAndContext();
  }, [currentWorkspace?.id, currentPhase]);

  const loadConversationAndContext = async () => {
    if (!currentWorkspace) return;
    await loadArtifacts(currentWorkspace.id);

    // Restore persisted conversation from DB
    try {
      const saved = await tauriInvoke<string | null>("get_conversation", {
        workspaceId: currentWorkspace.id,
        phase: currentPhase,
      });
      if (saved) {
        const parsed = JSON.parse(saved) as Message[];
        setMessages(parsed);
      }
    } catch {
      // No persisted conversation — start fresh
    }
  };

  // Build system prompt with artifact context
  const buildSystemPrompt = () => {
    const stateArtifact = artifacts.find(
      (a) => a.name === "STATE.md" || a.path?.endsWith("STATE.md")
    );
    const contextArtifact =
      artifacts.find((a) => a.path === `${currentPhase}/CONTEXT.md`) ??
      artifacts.find((a) => a.name === "CONTEXT.md" || a.path?.endsWith("CONTEXT.md"));

    const stateContent = stateArtifact?.content ?? "";
    const contextContent = contextArtifact?.content ?? "";

    const hasContext = stateContent.includes("Session Summary") || contextContent.length > 50;

    let prompt = `You are an AI engineering assistant in the "${currentWorkspace?.name || "current"}" workspace.
Current workflow phase: ${currentPhase}.
Be concise, actionable, and technical.`;

    if (hasContext) {
      prompt += `\n\n--- PREVIOUS SESSION CONTEXT ---`;
      if (contextContent.length > 50) {
        prompt += `\n\n[CONTEXT.md]\n${contextContent.slice(0, 1500)}`;
      }
      if (stateContent.includes("Session Summary")) {
        prompt += `\n\n[STATE.md - Last Session]\n${stateContent.slice(0, 1000)}`;
      }
      prompt += `\n--- END CONTEXT ---`;
      addEntry("system", "Context loaded from STATE.md + CONTEXT.md", "chat");
    }

    return prompt;
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isLoading) return;
    clearError();

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");

    // Persist user message immediately so it survives API errors
    if (currentWorkspace) {
      tauriInvoke("save_conversation", {
        workspaceId: currentWorkspace.id,
        phase: currentPhase,
        messages: JSON.stringify(history),
      }).catch(() => {});
    }

    try {
      const apiMessages: ChatMessage[] = history.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await invoke(
        apiMessages,
        buildSystemPrompt(),
        currentWorkspace?.id,
        currentPhase
      );

      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response,
        timestamp: new Date().toISOString(),
      };
      const updatedMessages = [...history, assistantMsg];
      setMessages(updatedMessages);

      // Persist conversation to DB (best-effort, non-blocking)
      if (currentWorkspace) {
        tauriInvoke("save_conversation", {
          workspaceId: currentWorkspace.id,
          phase: currentPhase,
          messages: JSON.stringify(updatedMessages),
        }).catch(() => {});
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Something went wrong. Please check your API key in Settings.",
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  };

  const handleEndSession = async () => {
    if (!currentWorkspace || messages.length === 0) return;
    setIsEndingSession(true);
    addEntry("system", "Ending session — generating summary…", "chat");

    try {
      // Ask Gemini to summarize the conversation
      const apiMessages: ChatMessage[] = [
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: END_SESSION_PROMPT },
      ];

      const summary = await invoke(
        apiMessages,
        `You are summarizing an AI engineering session for the "${currentWorkspace.name}" workspace. Phase: ${currentPhase}.`,
      );

      const now = new Date().toISOString();
      const stateContent = `# Session State\n\nLast updated: ${now}\n\n${summary}`;

      // Find existing STATE.md artifact or create new
      const existing = artifacts.find(
        (a) => a.name === "STATE.md" || a.path?.endsWith("STATE.md")
      );

      await saveArtifact({
        id: existing?.id,
        workspaceId: currentWorkspace.id,
        name: "STATE.md",
        type: "state",
        path: `${currentWorkspace.path}/.planning/STATE.md`,
        content: stateContent,
      });

      // Save per-phase archive artifact
      await saveArtifact({
        workspaceId: currentWorkspace.id,
        name: `${currentPhase}-summary.md`,
        type: currentPhase,
        path: `${currentWorkspace.path}/.planning/${currentPhase}-summary.md`,
        content: stateContent,
      });

      addEntry("system", `Session summary saved — ${currentPhase}-summary.md created`, "chat");

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `✓ Session ended. Summary saved.\n\n${summary}`,
          timestamp: now,
        },
      ]);

      setSessionEnded(true);
    } catch (e) {
      addEntry("error", `Failed to end session: ${e}`, "chat");
    } finally {
      setIsEndingSession(false);
    }
  };

  const handleAdvancePhase = async () => {
    const next = nextPhaseAfter(currentPhase);
    if (!next) return;
    setSessionEnded(false);
    await setCurrentPhase(next);
    // useEffect on currentPhase will reset messages + load new phase conversation
  };

  const handleNewSession = () => {
    setMessages([]);
    setSessionEnded(false);
    loadConversationAndContext();
    addEntry("system", "New session started — context reloaded", "chat");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isConfigured) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="text-center space-y-2">
          <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto" />
          <p className="font-medium">Gemini API not configured</p>
          <p className="text-sm text-muted-foreground">
            Go to <strong>Settings</strong> to add your API key.
          </p>
        </div>
      </div>
    );
  }

  const hasContext = artifacts.some(
    (a) => (a.name === "STATE.md" && a.content?.includes("Session Summary"))
  );

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 border-b px-4 py-2.5">
        <Bot className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">AI Chat</span>
        {hasContext && (
          <span className="text-xs text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded">
            context loaded
          </span>
        )}
        <span className="text-xs text-muted-foreground capitalize bg-muted px-2 py-0.5 rounded ml-1">
          {currentPhase}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs gap-1"
            onClick={handleNewSession}
            disabled={isLoading || isEndingSession}
            title="New session (reload context)"
          >
            <RefreshCw className="h-3 w-3" />
            New
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground"
            onClick={handleEndSession}
            disabled={isLoading || isEndingSession || messages.length === 0}
            title="End session and save summary to STATE.md"
          >
            {isEndingSession ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <LogOut className="h-3 w-3" />
            )}
            {isEndingSession ? "Saving…" : "End Session"}
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center space-y-2">
              <Bot className="h-8 w-8 text-muted-foreground mx-auto" />
              <p className="text-sm text-muted-foreground">
                Start a conversation in the{" "}
                <strong className="capitalize">{currentPhase}</strong> phase
              </p>
              {hasContext && (
                <p className="text-xs text-blue-500">
                  Previous session context loaded from STATE.md
                </p>
              )}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn("flex gap-3", msg.role === "user" && "flex-row-reverse")}
          >
            <div
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
              )}
            >
              {msg.role === "user" ? (
                <User className="h-3.5 w-3.5" />
              ) : (
                <Bot className="h-3.5 w-3.5" />
              )}
            </div>
            <div
              className={cn(
                "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                msg.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground"
              )}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}

        {(isLoading || isEndingSession) && (
          <div className="flex gap-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
              <Bot className="h-3.5 w-3.5" />
            </div>
            <div className="bg-muted rounded-lg px-3 py-2">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Advance-phase banner */}
      {sessionEnded && nextPhaseAfter(currentPhase) && (
        <div className="mx-4 mb-2 flex items-center justify-between rounded-md bg-primary/10 border border-primary/20 px-3 py-2 text-sm">
          <span>
            Phase <strong className="capitalize">{currentPhase}</strong> selesai.
            Lanjut ke <strong className="capitalize">{nextPhaseAfter(currentPhase)}</strong>?
          </span>
          <div className="flex items-center gap-2 shrink-0 ml-3">
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setSessionEnded(false)}>
              Tetap di sini
            </Button>
            <Button size="sm" className="h-7 text-xs gap-1" onClick={handleAdvancePhase}>
              <ArrowRight className="h-3 w-3" />
              {nextPhaseAfter(currentPhase)}
            </Button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mx-4 mb-2 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </div>
      )}

      {/* Input */}
      <div className="border-t p-4">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything… (Enter to send, Shift+Enter for newline)"
            rows={1}
            disabled={isLoading || isEndingSession}
            className="flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring max-h-32 overflow-y-auto disabled:opacity-50"
            style={{ minHeight: "38px" }}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={isLoading || isEndingSession || !input.trim()}
            className="shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
