import { useWorkspaceStore } from "@/stores/workspaceStore";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { WorkflowPhase } from "@/types";
import {
  MessageSquare,
  FileText,
  Play,
  CheckCircle,
  Rocket,
  ArrowRight,
} from "lucide-react";

const phaseConfig: Record<
  WorkflowPhase,
  { icon: React.ElementType; color: string; description: string }
> = {
  discuss: {
    icon: MessageSquare,
    color: "text-blue-500",
    description: "Define objectives, constraints, and requirements",
  },
  plan: {
    icon: FileText,
    color: "text-purple-500",
    description: "Create implementation plan with risks and research",
  },
  execute: {
    icon: Play,
    color: "text-orange-500",
    description: "Run subagents to implement tasks",
  },
  verify: {
    icon: CheckCircle,
    color: "text-green-500",
    description: "Run lint, tests, build, and UX checks",
  },
  ship: {
    icon: Rocket,
    color: "text-red-500",
    description: "Human approval and git checkpoint",
  },
};

const phases: WorkflowPhase[] = ["discuss", "plan", "execute", "verify", "ship"];

export function PlanningPanel() {
  const { currentPhase, setCurrentPhase } = useWorkspaceStore();

  const currentIndex = phases.indexOf(currentPhase);

  const canAdvance = currentIndex < phases.length - 1;
  const canGoBack = currentIndex > 0;

  const handleAdvance = () => {
    if (canAdvance) {
      setCurrentPhase(phases[currentIndex + 1]);
    }
  };

  const handleGoBack = () => {
    if (canGoBack) {
      setCurrentPhase(phases[currentIndex - 1]);
    }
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
                <p className="text-sm text-muted-foreground">
                  {config.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Current Phase Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {(() => {
              const Icon = phaseConfig[currentPhase].icon;
              return <Icon className={cn("h-5 w-5", phaseConfig[currentPhase].color)} />;
            })()}
            <span className="capitalize">{currentPhase} Phase</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PhaseContent phase={currentPhase} />
        </CardContent>
      </Card>
    </div>
  );
}

function PhaseContent({ phase }: { phase: WorkflowPhase }) {
  switch (phase) {
    case "discuss":
      return (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            In this phase, define the objectives, constraints, and requirements for
            your work session. The output will be saved as DISCUSS.md.
          </p>
          <div className="rounded-lg bg-muted p-4">
            <h4 className="font-medium">Expected Outputs:</h4>
            <ul className="mt-2 list-disc pl-4 text-sm text-muted-foreground">
              <li>Clear objective statement</li>
              <li>Constraints and limitations</li>
              <li>Success criteria</li>
              <li>Scope boundaries</li>
            </ul>
          </div>
        </div>
      );
    case "plan":
      return (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Create a detailed implementation plan with task breakdown, risks, and
            research findings. Outputs are PLAN.md and RESEARCH.md.
          </p>
          <div className="rounded-lg bg-muted p-4">
            <h4 className="font-medium">Expected Outputs:</h4>
            <ul className="mt-2 list-disc pl-4 text-sm text-muted-foreground">
              <li>Task breakdown with dependencies</li>
              <li>Risk assessment</li>
              <li>Research findings</li>
              <li>Architecture decisions</li>
            </ul>
          </div>
        </div>
      );
    case "execute":
      return (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Execute tasks using isolated subagents. Each task runs in a fresh
            context to prevent context rot.
          </p>
          <div className="rounded-lg bg-muted p-4">
            <h4 className="font-medium">Execution Status:</h4>
            <p className="mt-2 text-sm text-muted-foreground">
              No tasks currently running. Start execution to see progress.
            </p>
          </div>
        </div>
      );
    case "verify":
      return (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Run verification checks: lint, type checking, tests, and build. All
            checks must pass before shipping.
          </p>
          <div className="rounded-lg bg-muted p-4">
            <h4 className="font-medium">Verification Checks:</h4>
            <ul className="mt-2 list-disc pl-4 text-sm text-muted-foreground">
              <li>Lint check</li>
              <li>Type check</li>
              <li>Unit tests</li>
              <li>Build verification</li>
            </ul>
          </div>
        </div>
      );
    case "ship":
      return (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Review all changes, get human approval, and create a git checkpoint.
            This phase requires explicit approval for completion.
          </p>
          <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4">
            <h4 className="font-medium text-yellow-800">Approval Required</h4>
            <p className="mt-2 text-sm text-yellow-700">
              All changes must be reviewed and approved before shipping.
            </p>
          </div>
        </div>
      );
  }
}
