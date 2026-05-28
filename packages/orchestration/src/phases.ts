import {
  WorkflowPhase,
  PhaseState,
  WorkflowState,
  PHASE_ORDER,
  PHASE_ARTIFACTS,
} from "./types";

export function createInitialWorkflowState(
  workspaceId: string
): WorkflowState {
  const now = new Date();
  const phases = {} as Record<WorkflowPhase, PhaseState>;

  for (const phase of PHASE_ORDER) {
    phases[phase] = {
      phase,
      startedAt: now,
      artifacts: [],
      status: phase === "discuss" ? "active" : "pending",
    };
  }

  return {
    id: crypto.randomUUID(),
    workspaceId,
    currentPhase: "discuss",
    phases,
    createdAt: now,
    updatedAt: now,
  };
}

export function canTransitionTo(
  current: WorkflowPhase,
  target: WorkflowPhase
): boolean {
  const currentIndex = PHASE_ORDER.indexOf(current);
  const targetIndex = PHASE_ORDER.indexOf(target);

  // Can only move forward one phase at a time, or back to any previous phase
  return targetIndex === currentIndex + 1 || targetIndex < currentIndex;
}

export function getRequiredArtifacts(phase: WorkflowPhase): string[] {
  return PHASE_ARTIFACTS[phase];
}

export function transitionPhase(
  state: WorkflowState,
  targetPhase: WorkflowPhase
): WorkflowState {
  if (!canTransitionTo(state.currentPhase, targetPhase)) {
    throw new Error(
      `Cannot transition from ${state.currentPhase} to ${targetPhase}`
    );
  }

  const now = new Date();
  const updatedPhases = { ...state.phases };

  // Complete current phase
  updatedPhases[state.currentPhase] = {
    ...updatedPhases[state.currentPhase],
    completedAt: now,
    status: "completed",
  };

  // Activate target phase
  updatedPhases[targetPhase] = {
    ...updatedPhases[targetPhase],
    startedAt: now,
    status: "active",
  };

  return {
    ...state,
    currentPhase: targetPhase,
    phases: updatedPhases,
    updatedAt: now,
  };
}

export function getPhaseProgress(state: WorkflowState): number {
  const completedCount = Object.values(state.phases).filter(
    (p) => p.status === "completed"
  ).length;
  return (completedCount / PHASE_ORDER.length) * 100;
}
