import * as RadixDialog from "@radix-ui/react-dialog";
import { ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";
import { useApprovalStore } from "@/stores/approvalStore";
import { useWorkspaceStore } from "@/stores/workspaceStore";

const CATEGORY_LABELS: Record<string, string> = {
  workspace_delete: "Workspace Deletion",
  artifact_delete: "Artifact Deletion",
  phase_transition: "Phase Transition",
  credentials: "Credentials Change",
};

const CATEGORY_COLORS: Record<string, string> = {
  workspace_delete: "text-red-600 bg-red-50 border-red-200",
  artifact_delete: "text-orange-600 bg-orange-50 border-orange-200",
  phase_transition: "text-yellow-600 bg-yellow-50 border-yellow-200",
  credentials: "text-purple-600 bg-purple-50 border-purple-200",
};

const GOVERNANCE_BADGES: Record<string, { label: string; color: string }> = {
  lenient: { label: "Lenient", color: "bg-green-100 text-green-700" },
  standard: { label: "Standard", color: "bg-yellow-100 text-yellow-700" },
  strict: { label: "Strict", color: "bg-red-100 text-red-700" },
};

export function ApprovalModal() {
  const { pendingModal, resolveApproval } = useApprovalStore();
  const { currentWorkspace } = useWorkspaceStore();

  const isOpen = !!pendingModal;
  const request = pendingModal?.request;

  if (!request) return null;

  const categoryLabel = CATEGORY_LABELS[request.category] ?? request.category;
  const categoryColor = CATEGORY_COLORS[request.category] ?? "text-gray-600 bg-gray-50 border-gray-200";
  const governanceLevel = currentWorkspace?.governanceLevel ?? "standard";
  const governance = GOVERNANCE_BADGES[governanceLevel] ?? GOVERNANCE_BADGES.standard;

  const handleApprove = () => resolveApproval(request.id, true);
  const handleDeny = () => resolveApproval(request.id, false);

  return (
    <RadixDialog.Root open={isOpen}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <RadixDialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          {/* Header */}
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100">
              <ShieldAlert className="h-5 w-5 text-orange-600" />
            </div>
            <div className="flex-1">
              <RadixDialog.Title className="text-lg font-semibold">
                Approval Required
              </RadixDialog.Title>
              <RadixDialog.Description className="mt-0.5 text-sm text-muted-foreground">
                This operation requires human approval before proceeding.
              </RadixDialog.Description>
            </div>
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", governance.color)}>
              {governance.label}
            </span>
          </div>

          {/* Category badge */}
          <div className={cn("mt-4 rounded-md border px-3 py-2 text-sm font-medium", categoryColor)}>
            {categoryLabel}
          </div>

          {/* Operation */}
          <div className="mt-3 rounded-lg bg-muted p-3">
            <p className="text-sm font-medium">Operation</p>
            <p className="mt-1 text-sm text-muted-foreground">{request.operation}</p>
          </div>

          {/* Details */}
          {request.details && request.details !== "{}" && (
            <div className="mt-2 rounded-lg bg-muted p-3">
              <p className="text-sm font-medium">Details</p>
              <p className="mt-1 text-xs text-muted-foreground font-mono break-all">
                {request.details}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={handleDeny}
              className="gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <ShieldX className="h-4 w-4" />
              Deny
            </Button>
            <Button
              onClick={handleApprove}
              className="gap-2 bg-green-600 text-white hover:bg-green-700"
            >
              <ShieldCheck className="h-4 w-4" />
              Approve
            </Button>
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
