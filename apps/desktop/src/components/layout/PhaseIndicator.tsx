import { useWorkspaceStore } from "@/stores/workspaceStore";
import { cn } from "@/lib/utils";
import type { WorkflowPhase } from "@/types";

const phases: { id: WorkflowPhase; label: string }[] = [
  { id: "discuss", label: "Discuss" },
  { id: "plan",    label: "Plan"    },
  { id: "execute", label: "Execute" },
  { id: "verify",  label: "Verify"  },
  { id: "ship",    label: "Ship"    },
];

export function PhaseIndicator() {
  const { currentPhase, setCurrentPhase } = useWorkspaceStore();

  const currentIndex = phases.findIndex((p) => p.id === currentPhase);

  return (
    <div className="flex items-center gap-1">
      {phases.map((phase, index) => {
        const isActive    = phase.id === currentPhase;
        const isCompleted = index < currentIndex;
        const isNext      = index === currentIndex + 1;
        const isPending   = index > currentIndex + 1;
        const canClick    = isCompleted || isNext;

        return (
          <div key={phase.id} className="flex items-center">
            <div
              onClick={canClick ? () => setCurrentPhase(phase.id) : undefined}
              title={isPending ? "Complete the current phase first" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition-colors select-none",
                isActive    && "bg-primary text-primary-foreground",
                isCompleted && "bg-green-100 text-green-700 cursor-pointer hover:bg-green-200",
                isNext      && "bg-muted text-muted-foreground cursor-pointer hover:bg-primary/10 hover:text-primary ring-1 ring-primary/30",
                isPending   && "bg-muted text-muted-foreground/40 cursor-not-allowed"
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                  isActive    && "bg-primary-foreground/20",
                  isCompleted && "bg-green-200",
                  (isNext || isPending) && "bg-muted-foreground/20"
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
