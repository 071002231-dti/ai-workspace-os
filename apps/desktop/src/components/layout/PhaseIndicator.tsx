import { useWorkspaceStore } from "@/stores/workspaceStore";
import { cn } from "@/lib/utils";
import type { WorkflowPhase } from "@/types";

const phases: { id: WorkflowPhase; label: string; description: string }[] = [
  { id: "discuss", label: "Discuss", description: "Define objectives" },
  { id: "plan", label: "Plan", description: "Create implementation plan" },
  { id: "execute", label: "Execute", description: "Run tasks" },
  { id: "verify", label: "Verify", description: "Run checks" },
  { id: "ship", label: "Ship", description: "Commit & deploy" },
];

export function PhaseIndicator() {
  const { currentPhase } = useWorkspaceStore();

  const currentIndex = phases.findIndex((p) => p.id === currentPhase);

  return (
    <div className="flex items-center gap-1">
      {phases.map((phase, index) => {
        const isActive = phase.id === currentPhase;
        const isCompleted = index < currentIndex;
        const isPending = index > currentIndex;

        return (
          <div key={phase.id} className="flex items-center">
            <div
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                isActive && "bg-primary text-primary-foreground",
                isCompleted && "bg-green-100 text-green-700",
                isPending && "bg-muted text-muted-foreground"
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                  isActive && "bg-primary-foreground/20",
                  isCompleted && "bg-green-200",
                  isPending && "bg-muted-foreground/20"
                )}
              >
                {index + 1}
              </span>
              <span className="hidden sm:inline">{phase.label}</span>
            </div>
            {index < phases.length - 1 && (
              <div
                className={cn(
                  "mx-1 h-0.5 w-4",
                  index < currentIndex ? "bg-green-400" : "bg-muted"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
