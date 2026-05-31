import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { X, FolderOpen, ChevronRight, ChevronLeft, Check, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Template {
  id: string;
  name: string;
  description: string;
  icon: string;
  governance: "lenient" | "standard" | "strict";
}

const TEMPLATES: Template[] = [
  { id: "web-app", name: "Web App", description: "React + TypeScript + Tailwind stack", icon: "🌐", governance: "standard" },
  { id: "saas", name: "SaaS", description: "Full-stack SaaS with auth, billing, dashboard", icon: "🚀", governance: "strict" },
  { id: "dashboard", name: "Dashboard", description: "Data dashboard with charts and tables", icon: "📊", governance: "standard" },
  { id: "api-backend", name: "API Backend", description: "REST or GraphQL API service", icon: "⚙️", governance: "standard" },
  { id: "ai-tooling", name: "AI Tooling", description: "AI-powered tools with Claude/Gemini integration", icon: "🤖", governance: "strict" },
  { id: "blank", name: "Blank", description: "Start from scratch, no assumptions", icon: "📄", governance: "lenient" },
];

const GOVERNANCE_LEVELS = {
  lenient: {
    label: "Lenient",
    description: "Flexible — minimal approval gates, good for exploration and prototyping",
    color: "text-green-500",
    details: ["No approval required for most changes", "Soft warnings for risky operations", "Fast iteration cycle"],
  },
  standard: {
    label: "Standard",
    description: "Balanced — approval for destructive operations and schema changes",
    color: "text-yellow-500",
    details: ["Approval required for DB migrations", "Hard stop on credential changes", "Approval for bulk deletes"],
  },
  strict: {
    label: "Strict",
    description: "Maximum safety — approval for all significant changes, production-grade",
    color: "text-red-500",
    details: ["Approval required for all hard-stops", "Verify first before every phase", "Full audit trail required"],
  },
};

interface Props {
  onClose: () => void;
}

export function CreateWorkspaceWizard({ onClose }: Props) {
  const { createWorkspace, isLoading } = useWorkspaceStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [name, setName] = useState("");
  const [path, setPath] = useState("");
  const [governance, setGovernance] = useState<"lenient" | "standard" | "strict">("standard");
  const [createError, setCreateError] = useState<string | null>(null);

  const handlePickFolder = async () => {
    try {
      const selected = await invoke<string | null>("pick_folder");
      if (selected) {
        setPath(selected);
        if (!name) {
          const parts = selected.split("/");
          setName(parts[parts.length - 1] || "");
        }
      }
    } catch {
      // Dialog cancelled
    }
  };

  const handleSelectTemplate = (t: Template) => {
    setSelectedTemplate(t);
    setGovernance(t.governance);
  };

  const handleCreate = async () => {
    if (!name.trim() || !path.trim()) return;
    setCreateError(null);
    try {
      await createWorkspace(name.trim(), path.trim(), selectedTemplate?.id, governance);
      onClose();
    } catch (e) {
      const msg = e instanceof Error ? e.message : typeof e === "string" ? e : JSON.stringify(e);
      setCreateError(msg);
    }
  };

  const canNext = step === 1
    ? selectedTemplate !== null
    : step === 2
    ? name.trim().length > 0 && path.trim().length > 0
    : true;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-xl border bg-background shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold">New Workspace</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Step {step} of 3</p>
          </div>
          <button onClick={onClose} className="rounded-md p-1 hover:bg-accent">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex gap-0 border-b">
          {(["Template", "Location", "Governance"] as const).map((label, i) => (
            <div
              key={label}
              className={cn(
                "flex-1 py-2 text-center text-xs font-medium transition-colors",
                step === i + 1
                  ? "border-b-2 border-primary text-primary"
                  : step > i + 1
                  ? "text-muted-foreground"
                  : "text-muted-foreground/50"
              )}
            >
              {step > i + 1 && <Check className="inline h-3 w-3 mr-1" />}
              {label}
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="p-6 min-h-[340px]">
          {/* Step 1: Template */}
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Pick a template. It pre-fills CLAUDE.md, governance, and your first phase plan.
              </p>
              <div className="grid grid-cols-3 gap-3">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleSelectTemplate(t)}
                    className={cn(
                      "rounded-lg border p-4 text-left transition-all hover:border-primary/50 hover:bg-accent",
                      selectedTemplate?.id === t.id && "border-primary bg-primary/5 ring-1 ring-primary"
                    )}
                  >
                    <div className="text-2xl mb-2">{t.icon}</div>
                    <div className="font-medium text-sm">{t.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{t.description}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Location */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Name your workspace and choose where to store it.
              </p>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Workspace Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="my-project"
                  autoFocus
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Project Folder</label>
                <div className="flex gap-2">
                  <Input
                    value={path}
                    onChange={(e) => setPath(e.target.value)}
                    placeholder="/Users/you/projects/my-project"
                    className="font-mono text-sm"
                  />
                  <Button variant="outline" size="icon" onClick={handlePickFolder} title="Pick folder">
                    <FolderOpen className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  A <code className="bg-muted px-1 rounded">.planning/</code> folder will be created here.
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Governance */}
          {step === 3 && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                How strictly should AI follow approval gates? You can change this later.
              </p>
              <div className="space-y-2">
                {(Object.entries(GOVERNANCE_LEVELS) as [keyof typeof GOVERNANCE_LEVELS, typeof GOVERNANCE_LEVELS[keyof typeof GOVERNANCE_LEVELS]][]).map(([key, level]) => (
                  <button
                    key={key}
                    onClick={() => setGovernance(key)}
                    className={cn(
                      "w-full rounded-lg border p-4 text-left transition-all hover:border-primary/50",
                      governance === key && "border-primary bg-primary/5 ring-1 ring-primary"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={cn("font-medium text-sm", level.color)}>{level.label}</span>
                      {governance === key && <Check className="h-4 w-4 text-primary" />}
                    </div>
                    <p className="text-xs text-muted-foreground">{level.description}</p>
                    <ul className="mt-2 space-y-0.5">
                      {level.details.map((d) => (
                        <li key={d} className="text-xs text-muted-foreground flex items-center gap-1">
                          <span className="h-1 w-1 rounded-full bg-muted-foreground shrink-0" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Create error */}
        {createError && (
          <div className="mx-6 mb-2 flex items-start gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive border border-destructive/20">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{createError}</span>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between border-t px-6 py-4">
          <Button
            variant="outline"
            onClick={() => step > 1 ? setStep((s) => (s - 1) as 1 | 2 | 3) : onClose()}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            {step === 1 ? "Cancel" : "Back"}
          </Button>

          {step < 3 ? (
            <Button onClick={() => { setCreateError(null); setStep((s) => (s + 1) as 2 | 3); }} disabled={!canNext}>
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={handleCreate} disabled={isLoading || !name.trim() || !path.trim()}>
              {isLoading ? "Creating…" : "Create Workspace"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
