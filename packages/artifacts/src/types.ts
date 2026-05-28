export type ArtifactType =
  | "discuss"
  | "plan"
  | "research"
  | "execution"
  | "verification"
  | "context"
  | "state"
  | "custom";

export interface Artifact {
  id: string;
  workspaceId: string;
  name: string;
  type: ArtifactType;
  path: string;
  content: string;
  metadata: ArtifactMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export interface ArtifactMetadata {
  phase?: string;
  tags?: string[];
  version?: number;
  checksum?: string;
}

export interface ArtifactSearchResult {
  artifact: Artifact;
  highlights: string[];
  score: number;
}

export const ARTIFACT_FILE_MAP: Record<string, ArtifactType> = {
  "DISCUSS.md": "discuss",
  "PLAN.md": "plan",
  "RESEARCH.md": "research",
  "EXECUTION.md": "execution",
  "VERIFICATION.md": "verification",
  "CONTEXT.md": "context",
  "STATE.md": "state",
};
