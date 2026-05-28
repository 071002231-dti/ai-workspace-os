export type WorkflowPhase = "discuss" | "plan" | "execute" | "verify" | "ship";

export interface PhaseState {
  phase: WorkflowPhase;
  startedAt: Date;
  completedAt?: Date;
  artifacts: string[];
  status: "pending" | "active" | "completed" | "failed";
}

export interface WorkflowState {
  id: string;
  workspaceId: string;
  currentPhase: WorkflowPhase;
  phases: Record<WorkflowPhase, PhaseState>;
  createdAt: Date;
  updatedAt: Date;
}

export interface PhaseTransition {
  from: WorkflowPhase;
  to: WorkflowPhase;
  timestamp: Date;
  reason?: string;
}

export const PHASE_ORDER: WorkflowPhase[] = [
  "discuss",
  "plan",
  "execute",
  "verify",
  "ship",
];

export const PHASE_ARTIFACTS: Record<WorkflowPhase, string[]> = {
  discuss: ["DISCUSS.md"],
  plan: ["PLAN.md", "RESEARCH.md"],
  execute: ["EXECUTION.md"],
  verify: ["VERIFICATION.md"],
  ship: [],
};
