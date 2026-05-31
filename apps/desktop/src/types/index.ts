export type WorkflowPhase = "discuss" | "plan" | "execute" | "verify" | "ship";

export interface Workspace {
  id: string;
  name: string;
  path: string;
  template?: string;
  currentPhase: WorkflowPhase;
  governanceLevel: "lenient" | "standard" | "strict";
  createdAt: Date;
  updatedAt: Date;
}

export type HardStopCategory =
  | "workspace_delete"
  | "artifact_delete"
  | "phase_transition"
  | "credentials";

export interface ApprovalRequest {
  id: string;
  workspaceId: string;
  operation: string;
  category: HardStopCategory;
  details: string;
  status: "pending" | "approved" | "denied";
  createdAt: string;
  resolvedAt?: string;
  reason?: string;
}

export interface Artifact {
  id: string;
  workspaceId: string;
  name: string;
  type: ArtifactType;
  path: string;
  content: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export type ArtifactType =
  | "discuss"
  | "plan"
  | "execute"
  | "verify"
  | "ship"
  | "research"
  | "execution"
  | "verification"
  | "context"
  | "state"
  | "custom";

export interface Session {
  id: string;
  workspaceId: string;
  phase: WorkflowPhase;
  status: "active" | "completed" | "failed";
  startedAt: Date;
  endedAt?: Date;
  summary?: string;
}

export interface PhaseStatus {
  phase: WorkflowPhase;
  status: "pending" | "active" | "completed" | "failed";
  artifacts: string[];
  startedAt?: Date;
  completedAt?: Date;
}
