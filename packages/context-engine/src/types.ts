export interface ContextSnapshot {
  id: string;
  workspaceId: string;
  name: string;
  type: "auto" | "manual" | "checkpoint";
  artifacts: string[]; // artifact IDs
  state: Record<string, unknown>;
  createdAt: Date;
  metadata: SnapshotMetadata;
}

export interface SnapshotMetadata {
  phase?: string;
  trigger?: string;
  parentSnapshotId?: string;
  tags?: string[];
}

export interface RecoveryPlan {
  id: string;
  snapshotId: string;
  steps: RecoveryStep[];
  estimatedTime: number;
  createdAt: Date;
}

export interface RecoveryStep {
  order: number;
  action: "restore_artifact" | "restore_state" | "run_command" | "verify";
  target: string;
  params: Record<string, unknown>;
  status: "pending" | "running" | "completed" | "failed";
}

export interface ContextReconstructionResult {
  success: boolean;
  artifacts: string[];
  duration: number;
  errors: string[];
}
