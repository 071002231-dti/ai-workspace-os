import { useEffect } from "react";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { useArtifactStore } from "@/stores/artifactStore";
import { useAIProviderStore } from "@/stores/aiProviderStore";
import { useUIStore } from "@/stores/uiStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Bot,
  ChevronRight,
  Zap,
} from "lucide-react";

const PHASES = ["discuss", "plan", "execute", "verify", "ship"] as const;

const PHASE_COLORS: Record<string, string> = {
  discuss: "text-blue-500 bg-blue-500/10",
  plan: "text-yellow-500 bg-yellow-500/10",
  execute: "text-orange-500 bg-orange-500/10",
  verify: "text-purple-500 bg-purple-500/10",
  ship: "text-green-500 bg-green-500/10",
};

export function WorkspaceDashboard() {
  const { currentWorkspace, currentPhase, setCurrentPhase } = useWorkspaceStore();
  const { artifacts, loadArtifacts } = useArtifactStore();
  const { isConfigured, config } = useAIProviderStore();
  const { setActivePanel } = useUIStore();

  useEffect(() => {
    if (currentWorkspace) loadArtifacts(currentWorkspace.id);
  }, [currentWorkspace?.id]);

  const currentPhaseIndex = PHASES.indexOf(currentPhase as typeof PHASES[number]);

  // Parse VERIFICATION.md for verify status if it exists
  const verificationArtifact = artifacts.find((a) =>
    a.name.toLowerCase().includes("verification") || a.name === "VERIFICATION.md"
  );
  const verifyLines = verificationArtifact?.content?.split("\n") ?? [];
  const verifyChecks = [
    { label: "lint", status: getCheckStatus(verifyLines, "lint") },
    { label: "typecheck", status: getCheckStatus(verifyLines, "typecheck") },
    { label: "tests", status: getCheckStatus(verifyLines, "test") },
    { label: "build", status: getCheckStatus(verifyLines, "build") },
  ];

  const recentArtifacts = [...artifacts].slice(0, 4);

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">{currentWorkspace?.name}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {currentWorkspace?.path}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setActivePanel("chat")}>
          <Zap className="h-3.5 w-3.5 mr-1.5" />
          Ask AI
        </Button>
      </div>

      {/* Phase rail */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Current Phase</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-1">
            {PHASES.map((phase, i) => {
              const isDone = i < currentPhaseIndex;
              const isActive = i === currentPhaseIndex;
              return (
                <button
                  key={phase}
                  onClick={() => setCurrentPhase(phase)}
                  className={cn(
                    "flex-1 rounded-md px-2 py-1.5 text-xs font-medium capitalize transition-all",
                    isActive
                      ? PHASE_COLORS[phase]
                      : isDone
                      ? "text-muted-foreground bg-muted/50 line-through"
                      : "text-muted-foreground/50 hover:bg-muted"
                  )}
                >
                  {phase}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className={cn("h-2 flex-1 rounded-full bg-muted overflow-hidden")}>
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${((currentPhaseIndex + 1) / PHASES.length) * 100}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">
              {currentPhaseIndex + 1}/{PHASES.length}
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        {/* Verify Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Verify Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {verifyChecks.map(({ label, status }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <span className="capitalize">{label}</span>
                <StatusBadge status={status} />
              </div>
            ))}
            {!verificationArtifact && (
              <p className="text-xs text-muted-foreground mt-1">
                No VERIFICATION.md yet. Run verify phase to populate.
              </p>
            )}
          </CardContent>
        </Card>

        {/* AI Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">AI Provider</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Gemini</p>
                <p className="text-xs text-muted-foreground">{config?.model ?? "Not configured"}</p>
              </div>
              <div className={cn("ml-auto h-2 w-2 rounded-full", isConfigured ? "bg-green-500" : "bg-muted")} />
            </div>
            {!isConfigured && (
              <Button variant="outline" size="sm" className="w-full" onClick={() => setActivePanel("settings")}>
                Configure API Key
                <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Artifacts */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">Recent Artifacts</CardTitle>
          <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setActivePanel("artifacts")}>
            View all
          </Button>
        </CardHeader>
        <CardContent>
          {recentArtifacts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No artifacts yet. Start in the{" "}
              <button
                className="text-primary hover:underline"
                onClick={() => setActivePanel("chat")}
              >
                AI Chat
              </button>{" "}
              or create files in your workspace.
            </p>
          ) : (
            <div className="space-y-2">
              {recentArtifacts.map((artifact) => (
                <div
                  key={artifact.id}
                  className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-accent cursor-pointer"
                  onClick={() => setActivePanel("artifacts")}
                >
                  <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{artifact.name}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(artifact.updatedAt)}</p>
                  </div>
                  <span className="text-xs text-muted-foreground capitalize bg-muted px-1.5 py-0.5 rounded shrink-0">
                    {artifact.type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function getCheckStatus(lines: string[], keyword: string): "pass" | "fail" | "pending" {
  const line = lines.find((l) => l.toLowerCase().includes(keyword));
  if (!line) return "pending";
  if (line.toLowerCase().includes("pass") || line.includes("✅") || line.includes("✓")) return "pass";
  if (line.toLowerCase().includes("fail") || line.includes("❌") || line.includes("✗")) return "fail";
  return "pending";
}

function StatusBadge({ status }: { status: "pass" | "fail" | "pending" }) {
  if (status === "pass")
    return <CheckCircle className="h-4 w-4 text-green-500" />;
  if (status === "fail")
    return <XCircle className="h-4 w-4 text-destructive" />;
  return <Clock className="h-4 w-4 text-muted-foreground" />;
}
