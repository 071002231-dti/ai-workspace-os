import { useEffect } from "react";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { useArtifactStore } from "@/stores/artifactStore";
import { useSessionStore } from "@/stores/sessionStore";
import { useUIStore } from "@/stores/uiStore";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn, formatDate } from "@/lib/utils";
import type { WorkflowPhase, Artifact } from "@/types";
import {
  MessageSquare,
  FileText,
  Play,
  CheckCircle,
  Rocket,
  ArrowRight,
  Plus,
  ExternalLink,
  Clock,
  History,
} from "lucide-react";

const phaseConfig: Record<
  WorkflowPhase,
  { icon: React.ElementType; color: string; description: string; artifactName: string }
> = {
  discuss: {
    icon: MessageSquare,
    color: "text-blue-500",
    description: "Define objectives, constraints, and requirements",
    artifactName: "DISCUSS.md",
  },
  plan: {
    icon: FileText,
    color: "text-purple-500",
    description: "Create implementation plan with risks and research",
    artifactName: "PLAN.md",
  },
  execute: {
    icon: Play,
    color: "text-orange-500",
    description: "Run subagents to implement tasks",
    artifactName: "EXECUTE.md",
  },
  verify: {
    icon: CheckCircle,
    color: "text-green-500",
    description: "Run lint, tests, build, and UX checks",
    artifactName: "VERIFY.md",
  },
  ship: {
    icon: Rocket,
    color: "text-red-500",
    description: "Human approval and git checkpoint",
    artifactName: "SHIP.md",
  },
};

const phases: WorkflowPhase[] = ["discuss", "plan", "execute", "verify", "ship"];

export function PlanningPanel() {
  const { currentWorkspace, currentPhase, setCurrentPhase } = useWorkspaceStore();
  const { artifacts, loadArtifacts, selectArtifact, saveArtifact } = useArtifactStore();
  const { sessions, loadSessions } = useSessionStore();
  const { setActivePanel } = useUIStore();

  const currentIndex = phases.indexOf(currentPhase);
  const canAdvance = currentIndex < phases.length - 1;
  const canGoBack = currentIndex > 0;

  useEffect(() => {
    if (currentWorkspace?.id) {
      loadArtifacts(currentWorkspace.id);
      loadSessions(currentWorkspace.id);
    }
  }, [currentWorkspace?.id, loadArtifacts, loadSessions]);

  const getPhaseArtifacts = (phase: WorkflowPhase) =>
    artifacts.filter((a) => a.type === phase);

  const getPhaseSessions = (phase: WorkflowPhase) =>
    sessions.filter((s) => s.phase === phase);

  const handleOpenArtifact = (artifact: Artifact) => {
    selectArtifact(artifact);
    setActivePanel("artifacts");
  };

  const handleCreateArtifact = async (phase: WorkflowPhase) => {
    if (!currentWorkspace) return;
    const config = phaseConfig[phase];
    const artifact = await saveArtifact({
      workspaceId: currentWorkspace.id,
      name: config.artifactName,
      type: phase,
      path: config.artifactName,
      content: `# ${config.artifactName.replace(".md", "")}\n\n`,
    });
    selectArtifact(artifact);
    setActivePanel("artifacts");
  };

  const handleAdvance = () => {
    if (canAdvance) setCurrentPhase(phases[currentIndex + 1]);
  };

  const handleGoBack = () => {
    if (canGoBack) setCurrentPhase(phases[currentIndex - 1]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Planning Dashboard</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleGoBack} disabled={!canGoBack}>
            Previous Phase
          </Button>
          <Button onClick={handleAdvance} disabled={!canAdvance}>
            Next Phase
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Phase Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {phases.map((phase, index) => {
          const config = phaseConfig[phase];
          const Icon = config.icon;
          const isActive = phase === currentPhase;
          const isCompleted = index < currentIndex;
          const isPending = index > currentIndex;
          const phaseArtifacts = getPhaseArtifacts(phase);
          const phaseSessions = getPhaseSessions(phase);

          return (
            <Card
              key={phase}
              className={cn(
                "cursor-pointer transition-all",
                isActive && "ring-2 ring-primary",
                isCompleted && "bg-green-50",
                isPending && "opacity-60"
              )}
              onClick={() => setCurrentPhase(phase)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className={cn("h-5 w-5", config.color)} />
                    <CardTitle className="capitalize">{phase}</CardTitle>
                  </div>
                  {isCompleted && (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                  {isActive && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                      Active
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  {config.description}
                </p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  {phaseArtifacts.length > 0 && (
                    <span className="flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      {phaseArtifacts.length} artifact{phaseArtifacts.length !== 1 ? "s" : ""}
                    </span>
                  )}
                  {phaseSessions.length > 0 && (
                    <span className="flex items-center gap-1">
                      <History className="h-3 w-3" />
                      {phaseSessions.length} session{phaseSessions.length !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Current Phase Details */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              {(() => {
                const Icon = phaseConfig[currentPhase].icon;
                return <Icon className={cn("h-5 w-5", phaseConfig[currentPhase].color)} />;
              })()}
              <span className="capitalize">{currentPhase} Phase</span>
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleCreateArtifact(currentPhase)}
            >
              <Plus className="mr-1 h-3 w-3" />
              New {phaseConfig[currentPhase].artifactName}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Artifacts for current phase */}
          <PhaseArtifacts
            phase={currentPhase}
            artifacts={getPhaseArtifacts(currentPhase)}
            onOpen={handleOpenArtifact}
          />

          {/* Sessions for current phase */}
          <PhaseSessions sessions={getPhaseSessions(currentPhase)} />
        </CardContent>
      </Card>
    </div>
  );
}

function PhaseArtifacts({
  phase,
  artifacts,
  onOpen,
}: {
  phase: WorkflowPhase;
  artifacts: Artifact[];
  onOpen: (artifact: Artifact) => void;
}) {
  if (artifacts.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
        No artifacts yet for <span className="capitalize">{phase}</span> phase.
        Use the button above to create one.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium">Artifacts</h4>
      {artifacts.map((artifact) => (
        <div
          key={artifact.id}
          className="flex items-center justify-between rounded-lg border px-3 py-2 hover:bg-muted/50"
        >
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="truncate text-sm font-medium">{artifact.name}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0 ml-2">
            <span className="text-xs text-muted-foreground">
              {formatDate(new Date(artifact.updatedAt))}
            </span>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2"
              onClick={() => onOpen(artifact)}
            >
              <ExternalLink className="h-3 w-3" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function PhaseSessions({ sessions }: { sessions: { id: string; status: string; startedAt: string; endedAt?: string }[] }) {
  if (sessions.length === 0) return null;

  const activeSessions = sessions.filter((s) => s.status === "active");
  const completedSessions = sessions.filter((s) => s.status === "completed");

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium">Sessions</h4>
      <div className="flex items-center gap-4 rounded-lg bg-muted px-3 py-2 text-sm">
        {activeSessions.length > 0 && (
          <span className="flex items-center gap-1.5 text-primary">
            <Clock className="h-3.5 w-3.5" />
            {activeSessions.length} active
          </span>
        )}
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <CheckCircle className="h-3.5 w-3.5" />
          {completedSessions.length} completed
        </span>
        <span className="text-muted-foreground">
          {sessions.length} total
        </span>
      </div>
    </div>
  );
}
