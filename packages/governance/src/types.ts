export type PolicySeverity = "info" | "warning" | "hard_stop";

export interface Policy {
  id: string;
  name: string;
  description: string;
  severity: PolicySeverity;
  patterns: string[];
  action: "block" | "warn" | "require_approval";
}

export interface PolicyViolation {
  policyId: string;
  severity: PolicySeverity;
  message: string;
  context: ViolationContext;
  timestamp: Date;
}

export interface ViolationContext {
  file?: string;
  line?: number;
  operation?: string;
  details?: Record<string, unknown>;
}

export interface ApprovalRequest {
  id: string;
  workspaceId: string;
  type: "destructive_operation" | "credential_access" | "bulk_change" | "deployment";
  description: string;
  violations: PolicyViolation[];
  status: "pending" | "approved" | "rejected";
  requestedAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
}

export interface GovernanceConfig {
  policies: Policy[];
  approvalRequired: string[];
  autoApprove: string[];
}
