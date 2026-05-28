export type VerificationMode = "fast" | "standard" | "strict";

export type CheckType = "lint" | "typecheck" | "test" | "build" | "security";

export interface VerificationCheck {
  type: CheckType;
  name: string;
  command: string;
  required: boolean;
  timeout: number; // milliseconds
}

export interface CheckResult {
  check: VerificationCheck;
  passed: boolean;
  output: string;
  duration: number;
  timestamp: Date;
}

export interface VerificationReport {
  id: string;
  workspaceId: string;
  mode: VerificationMode;
  checks: CheckResult[];
  passed: boolean;
  startedAt: Date;
  completedAt: Date;
  summary: string;
}

export const DEFAULT_CHECKS: Record<VerificationMode, CheckType[]> = {
  fast: ["lint", "typecheck"],
  standard: ["lint", "typecheck", "test"],
  strict: ["lint", "typecheck", "test", "build", "security"],
};

export const CHECK_TIMEOUTS: Record<CheckType, number> = {
  lint: 30000,
  typecheck: 60000,
  test: 300000,
  build: 300000,
  security: 120000,
};
