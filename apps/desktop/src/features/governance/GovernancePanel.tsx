import { useEffect } from "react";
import { ShieldAlert, ShieldCheck, ShieldX, Shield, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn, formatDate } from "@/lib/utils";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { useApprovalStore } from "@/stores/approvalStore";
import type { ApprovalRequest } from "@/types";

const GOVERNANCE_INFO = {
  lenient: {
    label: "Lenient",
    color: "text-green-600",
    bgColor: "bg-green-50 border-green-200",
    badgeColor: "bg-green-100 text-green-700",
    description: "Flexible mode — minimal approval gates, good for exploration and prototyping.",
    rules: [
      "No approval required for any operations",
      "Soft warnings for risky operations",
      "Fast iteration cycle",
    ],
  },
  standard: {
    label: "Standard",
    color: "text-yellow-600",
    bgColor: "bg-yellow-50 border-yellow-200",
    badgeColor: "bg-yellow-100 text-yellow-700",
    description: "Balanced mode — approval required for destructive operations.",
    rules: [
      "Approval required for workspace deletion",
      "Approval required for artifact deletion",
      "Approval required for credential changes",
      "Phase transitions are free",
    ],
  },
  strict: {
    label: "Strict",
    color: "text-red-600",
    bgColor: "bg-red-50 border-red-200",
    badgeColor: "bg-red-100 text-red-700",
    description: "Maximum safety — approval required for all hard-stop operations.",
    rules: [
      "Approval required for all hard-stop categories",
      "Workspace deletion requires approval",
      "Artifact deletion requires approval",
      "Phase transitions require approval",
      "Credential changes require approval",
    ],
  },
};

const STATUS_ICONS = {
  pending: <Clock className="h-4 w-4 text-yellow-500" />,
  approved: <ShieldCheck className="h-4 w-4 text-green-500" />,
  denied: <ShieldX className="h-4 w-4 text-red-500" />,
};

const STATUS_BADGE = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-green-100 text-green-700",
  denied: "bg-red-100 text-red-700",
};

const CATEGORY_LABELS: Record<string, string> = {
  workspace_delete: "Workspace Deletion",
  artifact_delete: "Artifact Deletion",
  phase_transition: "Phase Transition",
  credentials: "Credentials Change",
};

export function GovernancePanel() {
  const { currentWorkspace } = useWorkspaceStore();
  const { requests, isLoading, loadRequests } = useApprovalStore();

  const governanceLevel = (currentWorkspace?.governanceLevel ?? "standard") as keyof typeof GOVERNANCE_INFO;
  const info = GOVERNANCE_INFO[governanceLevel] ?? GOVERNANCE_INFO.standard;

  useEffect(() => {
    if (currentWorkspace?.id) {
      loadRequests(currentWorkspace.id);
    }
  }, [currentWorkspace?.id, loadRequests]);

  const pending = requests.filter((r) => r.status === "pending");
  const history = requests.filter((r) => r.status !== "pending");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Governance</h2>
        <span className={cn("rounded-full px-3 py-1 text-sm font-medium", info.badgeColor)}>
          {info.label}
        </span>
      </div>

      {/* Governance Level Card */}
      <Card className={cn("border", info.bgColor)}>
        <CardHeader className="pb-2">
          <CardTitle className={cn("flex items-center gap-2 text-base", info.color)}>
            <Shield className="h-5 w-5" />
            {info.label} Governance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">{info.description}</p>
          <ul className="space-y-1">
            {info.rules.map((rule) => (
              <li key={rule} className="flex items-start gap-2 text-sm">
                <span className={cn("mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full", info.color.replace("text-", "bg-"))} />
                {rule}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Pending Approvals */}
      {pending.length > 0 && (
        <div className="space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-yellow-600">
            <ShieldAlert className="h-4 w-4" />
            Pending Approvals ({pending.length})
          </h3>
          {pending.map((req) => (
            <ApprovalCard key={req.id} request={req} />
          ))}
        </div>
      )}

      {/* Approval History */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Approval History
          {history.length > 0 && <span className="ml-1">({history.length})</span>}
        </h3>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : history.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-10 text-muted-foreground">
            <Shield className="h-10 w-10 opacity-30" />
            <p className="mt-3 text-sm">No approval history yet</p>
            <p className="text-xs">Approvals will appear here as operations are reviewed</p>
          </div>
        ) : (
          history.map((req) => <ApprovalCard key={req.id} request={req} />)
        )}
      </div>
    </div>
  );
}

function ApprovalCard({ request }: { request: ApprovalRequest }) {
  return (
    <Card>
      <CardContent className="py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="mt-0.5 shrink-0">
              {STATUS_ICONS[request.status]}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{request.operation}</p>
              <p className="text-xs text-muted-foreground">
                {CATEGORY_LABELS[request.category] ?? request.category}
              </p>
              {request.reason && (
                <p className="mt-1 text-xs text-muted-foreground italic">
                  Reason: {request.reason}
                </p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", STATUS_BADGE[request.status])}>
              {request.status}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatDate(new Date(request.createdAt))}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
