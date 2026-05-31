import { useState } from "react";
import { FolderOpen, Plus, Trash2, Shield } from "lucide-react";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { useApprovalStore } from "@/stores/approvalStore";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { CreateWorkspaceWizard } from "./CreateWorkspaceWizard";
import { formatDate, cn } from "@/lib/utils";

const GOVERNANCE_BADGE: Record<string, string> = {
  lenient: "bg-green-100 text-green-700",
  standard: "bg-yellow-100 text-yellow-700",
  strict: "bg-red-100 text-red-700",
};

export function WorkspaceSelector() {
  const { workspaces, openWorkspace, deleteWorkspace } = useWorkspaceStore();
  const { requestApproval } = useApprovalStore();
  const [showWizard, setShowWizard] = useState(false);

  const handleDelete = async (e: React.MouseEvent, workspaceId: string, workspaceName: string) => {
    e.stopPropagation();

    const workspace = workspaces.find((w) => w.id === workspaceId);
    const governanceLevel = workspace?.governanceLevel ?? "standard";

    // lenient skips approval; standard + strict require it
    if (governanceLevel !== "lenient") {
      const approved = await requestApproval(
        workspaceId,
        `Delete workspace "${workspaceName}"`,
        "workspace_delete",
        JSON.stringify({ workspaceId, workspaceName, governanceLevel })
      );
      if (!approved) return;
    }

    await deleteWorkspace(workspaceId);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-8">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold">AI Workspace OS</h1>
          <p className="mt-2 text-muted-foreground">
            AI-native engineering workspace for structured development
          </p>
        </div>

        <Button onClick={() => setShowWizard(true)} className="w-full" size="lg">
          <Plus className="mr-2 h-5 w-5" />
          Create New Workspace
        </Button>

        {workspaces.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Recent Workspaces</h2>
            <div className="space-y-2">
              {workspaces.map((workspace) => {
                const govLevel = workspace.governanceLevel ?? "standard";
                const badgeColor = GOVERNANCE_BADGE[govLevel] ?? GOVERNANCE_BADGE.standard;
                return (
                  <Card
                    key={workspace.id}
                    className="cursor-pointer transition-colors hover:bg-accent"
                    onClick={() => openWorkspace(workspace.id)}
                  >
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <FolderOpen className="h-5 w-5 text-primary" />
                        <div>
                          <div className="font-medium">{workspace.name}</div>
                          <div className="text-sm text-muted-foreground">{workspace.path}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-xs text-muted-foreground capitalize bg-muted px-2 py-0.5 rounded">
                          {workspace.currentPhase || "discuss"}
                        </div>
                        <div className={cn("flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium", badgeColor)}>
                          <Shield className="h-3 w-3" />
                          {govLevel}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(workspace.updatedAt)}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleDelete(e, workspace.id, workspace.name)}
                        >
                          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {showWizard && <CreateWorkspaceWizard onClose={() => setShowWizard(false)} />}
    </div>
  );
}
