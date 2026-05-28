import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Play, CheckCircle, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { useWorkspaceStore } from "@/stores/workspaceStore";

type CheckStatus = "pending" | "running" | "passed" | "failed";
type VerificationMode = "fast" | "standard" | "strict";

interface Check {
  id: string;
  name: string;
  description: string;
  status: CheckStatus;
  duration?: number;
  output?: string;
}

const initialChecks: Check[] = [
  { id: "lint", name: "Lint", description: "ESLint check", status: "pending" },
  { id: "typecheck", name: "Type Check", description: "TypeScript compilation", status: "pending" },
  { id: "test", name: "Tests", description: "Unit and integration tests", status: "pending" },
  { id: "build", name: "Build", description: "Production build", status: "pending" },
];

export function VerificationPanel() {
  const { currentWorkspace } = useWorkspaceStore();
  const [mode, setMode] = useState<VerificationMode>("standard");
  const [checks, setChecks] = useState<Check[]>(initialChecks);
  const [isRunning, setIsRunning] = useState(false);

  const runVerification = async () => {
    if (!currentWorkspace) return;

    setIsRunning(true);
    setChecks((prev) => prev.map((c) => ({ ...c, status: "pending" as CheckStatus })));

    try {
      const result = await invoke<{
        checks: Check[];
        passed: boolean;
        totalDuration: number;
      }>("run_verification", {
        workspacePath: currentWorkspace.path,
        mode,
      });

      setChecks(result.checks);
    } catch (error) {
      console.error("Verification failed:", error);
      setChecks((prev) =>
        prev.map((c) => ({
          ...c,
          status: "failed" as CheckStatus,
          output: error instanceof Error ? error.message : "Verification failed",
        }))
      );
    } finally {
      setIsRunning(false);
    }
  };

  const passedCount = checks.filter((c) => c.status === "passed").length;
  const failedCount = checks.filter((c) => c.status === "failed").length;
  const allPassed = passedCount === checks.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Verification</h2>
        <div className="flex items-center gap-4">
          <div className="flex rounded-lg border p-1">
            {(["fast", "standard", "strict"] as VerificationMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cn(
                  "rounded-md px-3 py-1 text-sm capitalize transition-colors",
                  mode === m
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <Button onClick={runVerification} disabled={isRunning}>
            <Play className="mr-2 h-4 w-4" />
            {isRunning ? "Running..." : "Run Verification"}
          </Button>
        </div>
      </div>

      {/* Summary */}
      {(passedCount > 0 || failedCount > 0) && (
        <Card className={cn(allPassed ? "border-green-200 bg-green-50" : failedCount > 0 ? "border-red-200 bg-red-50" : "")}>
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex items-center gap-2">
              {allPassed ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : failedCount > 0 ? (
                <XCircle className="h-5 w-5 text-red-500" />
              ) : (
                <Clock className="h-5 w-5 text-muted-foreground" />
              )}
              <span className="font-medium">
                {allPassed
                  ? "All checks passed"
                  : failedCount > 0
                  ? `${failedCount} check(s) failed`
                  : "Verification in progress"}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              {passedCount} / {checks.length} passed
            </div>
          </CardContent>
        </Card>
      )}

      {/* Check List */}
      <div className="grid gap-4 md:grid-cols-2">
        {checks.map((check) => (
          <Card key={check.id}>
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <StatusIcon status={check.status} />
                <div>
                  <div className="font-medium">{check.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {check.description}
                  </div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                {check.duration && `${(check.duration / 1000).toFixed(1)}s`}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Mode Description */}
      <Card>
        <CardHeader>
          <CardTitle>Verification Mode: {mode}</CardTitle>
        </CardHeader>
        <CardContent>
          {mode === "fast" && (
            <p className="text-muted-foreground">
              Fast mode runs only lint and type checks. Use for quick feedback during
              development.
            </p>
          )}
          {mode === "standard" && (
            <p className="text-muted-foreground">
              Standard mode runs lint, type checks, and tests. Recommended for most
              development work.
            </p>
          )}
          {mode === "strict" && (
            <p className="text-muted-foreground">
              Strict mode runs all checks including build verification and security
              scans. Required before shipping.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatusIcon({ status }: { status: CheckStatus }) {
  switch (status) {
    case "pending":
      return <Clock className="h-5 w-5 text-muted-foreground" />;
    case "running":
      return (
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      );
    case "passed":
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    case "failed":
      return <XCircle className="h-5 w-5 text-red-500" />;
  }
}
