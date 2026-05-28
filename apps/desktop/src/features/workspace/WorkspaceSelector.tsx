import { useState } from "react";
import { FolderOpen, Plus, Trash2 } from "lucide-react";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { CreateWorkspaceWizard } from "./CreateWorkspaceWizard";
import { formatDate } from "@/lib/utils";

export function WorkspaceSelector() {
  const { workspaces, openWorkspace, deleteWorkspace } = useWorkspaceStore();
  const [showWizard, setShowWizard] = useState(false);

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
              {workspaces.map((workspace) => (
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
                    <div className="flex items-center gap-4">
                      <div className="text-xs text-muted-foreground capitalize bg-muted px-2 py-0.5 rounded">
                        {workspace.currentPhase || "discuss"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatDate(workspace.updatedAt)}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteWorkspace(workspace.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {showWizard && <CreateWorkspaceWizard onClose={() => setShowWizard(false)} />}
    </div>
  );
}
