import { useEffect, useState } from "react";
import { GitCommit, GitBranch, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { useGitStore } from "@/stores/gitStore";

export function ShipPanel() {
  const { currentWorkspace, currentPhase } = useWorkspaceStore();
  const { status, commits, isLoading, loadStatus, addAll, commit, initRepo, loadLog } =
    useGitStore();
  const [commitMessage, setCommitMessage] = useState("");
  const [isCommitting, setIsCommitting] = useState(false);

  useEffect(() => {
    if (currentWorkspace?.path) {
      loadStatus(currentWorkspace.path);
      loadLog(currentWorkspace.path);
    }
  }, [currentWorkspace?.path, loadStatus, loadLog]);

  const handleCommit = async () => {
    if (!currentWorkspace || !commitMessage.trim()) return;

    setIsCommitting(true);
    try {
      await addAll(currentWorkspace.path);
      await commit(currentWorkspace.path, commitMessage, currentPhase);
      setCommitMessage("");
      alert("Changes committed successfully!");
    } catch (error) {
      alert("Commit failed: " + (error instanceof Error ? error.message : "Unknown error"));
    } finally {
      setIsCommitting(false);
    }
  };

  const handleInitRepo = async () => {
    if (!currentWorkspace) return;
    try {
      await initRepo(currentWorkspace.path);
      alert("Git repository initialized!");
    } catch (error) {
      alert("Init failed: " + (error instanceof Error ? error.message : "Unknown error"));
    }
  };

  if (isLoading && !status) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading git status...</p>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Ship</h2>
        <Card>
          <CardContent className="py-8">
            <div className="text-center space-y-4">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
              <p className="text-muted-foreground">Not a git repository</p>
              <Button onClick={handleInitRepo}>Initialize Git Repository</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Ship</h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <GitBranch className="h-4 w-4" />
          {status.branch}
        </div>
      </div>

      {/* Status Card */}
      <Card>
        <CardHeader>
          <CardTitle>Git Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {status.isClean ? (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                <span>Working tree clean</span>
              </div>
            ) : (
              <div className="space-y-3">
                {status.stagedFiles.length > 0 && (
                  <div>
                    <p className="font-medium text-sm mb-1">
                      Staged ({status.stagedFiles.length})
                    </p>
                    <ul className="text-xs text-muted-foreground pl-4 space-y-0.5">
                      {status.stagedFiles.slice(0, 10).map((f) => (
                        <li key={f} className="font-mono">
                          {f}
                        </li>
                      ))}
                      {status.stagedFiles.length > 10 && (
                        <li className="italic">
                          ... and {status.stagedFiles.length - 10} more
                        </li>
                      )}
                    </ul>
                  </div>
                )}
                {status.unstagedFiles.length > 0 && (
                  <div>
                    <p className="font-medium text-sm mb-1">
                      Unstaged ({status.unstagedFiles.length})
                    </p>
                    <ul className="text-xs text-muted-foreground pl-4 space-y-0.5">
                      {status.unstagedFiles.slice(0, 10).map((f) => (
                        <li key={f} className="font-mono">
                          {f}
                        </li>
                      ))}
                      {status.unstagedFiles.length > 10 && (
                        <li className="italic">
                          ... and {status.unstagedFiles.length - 10} more
                        </li>
                      )}
                    </ul>
                  </div>
                )}
                {status.untrackedFiles.length > 0 && (
                  <div>
                    <p className="font-medium text-sm mb-1">
                      Untracked ({status.untrackedFiles.length})
                    </p>
                    <ul className="text-xs text-muted-foreground pl-4 space-y-0.5">
                      {status.untrackedFiles.slice(0, 10).map((f) => (
                        <li key={f} className="font-mono">
                          {f}
                        </li>
                      ))}
                      {status.untrackedFiles.length > 10 && (
                        <li className="italic">
                          ... and {status.untrackedFiles.length - 10} more
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Commit Card */}
      {!status.isClean && (
        <Card>
          <CardHeader>
            <CardTitle>Create Commit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                placeholder="Commit message..."
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleCommit();
                  }
                }}
              />
              <Button
                onClick={handleCommit}
                disabled={!commitMessage.trim() || isCommitting}
                className="w-full"
              >
                <GitCommit className="mr-2 h-4 w-4" />
                {isCommitting ? "Committing..." : "Commit Changes"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Commits */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Commits</CardTitle>
        </CardHeader>
        <CardContent>
          {commits.length > 0 ? (
            <ul className="space-y-1.5">
              {commits.map((commit, index) => (
                <li key={index} className="text-sm font-mono text-muted-foreground">
                  {commit}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">No commits yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
