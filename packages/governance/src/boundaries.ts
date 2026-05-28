import { Policy, PolicyViolation, ViolationContext } from "./types";

export const HARD_STOP_POLICIES: Policy[] = [
  {
    id: "credential_access",
    name: "Credential Access",
    description: "Access to credentials, secrets, or environment files",
    severity: "hard_stop",
    patterns: [".env", ".env.*", "credentials.*", "secrets.*", "*.pem", "*.key"],
    action: "require_approval",
  },
  {
    id: "destructive_migration",
    name: "Destructive Migration",
    description: "Database operations that destroy data",
    severity: "hard_stop",
    patterns: ["DROP TABLE", "DROP DATABASE", "TRUNCATE", "DELETE FROM"],
    action: "require_approval",
  },
  {
    id: "bulk_deletion",
    name: "Bulk File Deletion",
    description: "Deleting more than 10 files at once",
    severity: "hard_stop",
    patterns: [],
    action: "require_approval",
  },
  {
    id: "production_deployment",
    name: "Production Deployment",
    description: "Deployment to production environment",
    severity: "hard_stop",
    patterns: ["deploy:prod", "deploy production", "PRODUCTION=true"],
    action: "require_approval",
  },
  {
    id: "auth_changes",
    name: "Authentication Changes",
    description: "Changes to authentication or authorization logic",
    severity: "hard_stop",
    patterns: ["auth", "authentication", "authorization", "permission", "role"],
    action: "require_approval",
  },
  {
    id: "payment_changes",
    name: "Payment System Changes",
    description: "Changes to payment processing logic",
    severity: "hard_stop",
    patterns: ["payment", "billing", "subscription", "stripe", "paypal"],
    action: "require_approval",
  },
];

export function checkForViolations(
  content: string,
  policies: Policy[],
  context: ViolationContext
): PolicyViolation[] {
  const violations: PolicyViolation[] = [];

  for (const policy of policies) {
    for (const pattern of policy.patterns) {
      const regex = new RegExp(pattern, "gi");
      if (regex.test(content)) {
        violations.push({
          policyId: policy.id,
          severity: policy.severity,
          message: `${policy.name}: ${policy.description}`,
          context,
          timestamp: new Date(),
        });
        break;
      }
    }
  }

  return violations;
}

export function requiresApproval(violations: PolicyViolation[]): boolean {
  return violations.some((v) => v.severity === "hard_stop");
}

export function getViolationSummary(violations: PolicyViolation[]): string {
  if (violations.length === 0) return "No policy violations detected";

  const hardStops = violations.filter((v) => v.severity === "hard_stop");
  const warnings = violations.filter((v) => v.severity === "warning");

  const parts: string[] = [];
  if (hardStops.length > 0) {
    parts.push(`${hardStops.length} hard stop(s)`);
  }
  if (warnings.length > 0) {
    parts.push(`${warnings.length} warning(s)`);
  }

  return parts.join(", ");
}
