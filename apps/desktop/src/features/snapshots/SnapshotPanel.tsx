import { useEffect, useState } from "react";
import { Camera, RotateCcw, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ConfirmationModal } from "@/components/ui/Dialog";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { useSnapshotStore } from "@/stores/snapshotStore";
import { cn, formatDate } from "@/lib/utils";

export function SnapshotPanel() {
  const { currentWorkspace, currentPhase } = useWorkspaceStore();
  const { snapshots, isLoading, loadSnapshots, createSnapshot, restoreSnapshot, deleteSnapshot } =
    useSnapshotStore();
  const [snapshotName, setSnapshotName] = useState("");
  const [pendingAction, setPendingAction] = useState<{
    type: "restore" | "delete";
    id: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    if (currentWorkspace?.id) {
      loadSnapshots(currentWorkspace.id);
    }
  }, [currentWorkspace?.id, loadSnapshots]);

  const handleCreateSnapshot = async () => {
    if (!currentWorkspace || !snapshotName.trim()) return;

    try {
      await createSnapshot(currentWorkspace.id, snapshotName, "manual", currentPhase);
      setSnapshotName("");
    } catch (error) {
      console.error("Failed to create snapshot:", error);
    }
  };

  const handleConfirm = async () => {
    if (!pendingAction) return;
    const { type, id } = pendingAction;
    setPendingAction(null);
    try {
      if (type === "restore") {
        await restoreSnapshot(id);
        window.location.reload();
      } else {
        await deleteSnapshot(id);
      }
    } catch (error) {
      console.error(`Failed to ${type} snapshot:`, error);
    }
  };

  if (isLoading && snapshots.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading snapshots...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ConfirmationModal
        open={pendingAction !== null}
        title={pendingAction?.type === "restore" ? "Restore Snapshot" : "Delete Snapshot"}
        description={
          pendingAction?.type === "restore"
            ? `Restore "${pendingAction?.name}"? Current workspace state and artifact content will be overwritten.`
            : `Delete "${pendingAction?.name}"? This cannot be undone.`
        }
        confirmLabel={pendingAction?.type === "restore" ? "Restore" : "Delete"}
        destructive
        onConfirm={handleConfirm}
        onCancel={() => setPendingAction(null)}
      />
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Snapshots</h2>
        <div className="flex gap-2">
          <Input
            placeholder="Snapshot name..."
            value={snapshotName}
            onChange={(e) => setSnapshotName(e.target.value)}
            className="w-48"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleCreateSnapshot();
              }
            }}
          />
          <Button onClick={handleCreateSnapshot} disabled={!snapshotName.trim() || isLoading}>
            <Camera className="mr-2 h-4 w-4" />
            Create Snapshot
          </Button>
        </div>
      </div>

      {snapshots.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {snapshots.map((snapshot) => (
            <Card key={snapshot.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-base">{snapshot.name}</CardTitle>
                    <p className="mt-1 text-xs text-muted-foreground capitalize">
                      {snapshot.snapshotType} snapshot
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs",
                      snapshot.snapshotType === "auto" && "bg-blue-100 text-blue-700",
                      snapshot.snapshotType === "manual" && "bg-green-100 text-green-700",
                      snapshot.snapshotType === "checkpoint" && "bg-purple-100 text-purple-700"
                    )}
                  >
                    {snapshot.snapshotType}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {formatDate(new Date(snapshot.createdAt))}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPendingAction({ type: "restore", id: snapshot.id, name: snapshot.name })}
                      disabled={isLoading}
                    >
                      <RotateCcw className="mr-1 h-3 w-3" />
                      Restore
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPendingAction({ type: "delete", id: snapshot.id, name: snapshot.name })}
                      disabled={isLoading}
                    >
                      <Trash2 className="mr-1 h-3 w-3" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12">
          <Camera className="h-16 w-16 text-muted-foreground opacity-50" />
          <p className="mt-4 text-muted-foreground">No snapshots yet</p>
          <p className="text-sm text-muted-foreground">
            Create one to save your current state
          </p>
        </div>
      )}
    </div>
  );
}
