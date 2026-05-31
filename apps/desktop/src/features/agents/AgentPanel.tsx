import { useEffect, useState } from "react";
import { Plus, Play, Trash2, Layers } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { AgentCard } from "./AgentCard";
import { useAgentStore, type TaskDef } from "@/stores/agentStore";
import { useArtifactStore } from "@/stores/artifactStore";
import { useWorkspaceStore } from "@/stores/workspaceStore";

export function AgentPanel() {
  const { currentWorkspace } = useWorkspaceStore();
  const { agents, isRunning, error, loadAgents, runPlan, clearAgents } = useAgentStore();
  const { artifacts, loadArtifacts } = useArtifactStore();

  const [tasks, setTasks] = useState<TaskDef[]>([]);
  const [taskInput, setTaskInput] = useState("");
  const [waveInput, setWaveInput] = useState("1");
  const [scopeInput, setScopeInput] = useState("");

  useEffect(() => {
    if (currentWorkspace?.id) {
      loadAgents(currentWorkspace.id);
      loadArtifacts(currentWorkspace.id);
    }
  }, [currentWorkspace?.id, loadAgents, loadArtifacts]);

  const addTask = () => {
    const task = taskInput.trim();
    if (!task) return;
    const wave = Math.max(1, parseInt(waveInput) || 1);
    setTasks((prev) => [...prev, { task, wave, artifactScope: scopeInput.trim() || undefined }]);
    setTaskInput("");
    setScopeInput("");
  };

  const removeTask = (index: number) => {
    setTasks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRunPlan = async () => {
    if (!currentWorkspace || tasks.length === 0 || isRunning) return;
    const stateArtifact = artifacts.find((a) => a.name === "STATE.md" || a.path?.endsWith("STATE.md"));
    await runPlan(currentWorkspace.id, tasks, stateArtifact?.content ?? "");
  };

  const handleClear = async () => {
    if (!currentWorkspace) return;
    await clearAgents(currentWorkspace.id);
  };

  // Group agents by wave
  const waves = [...new Set(agents.map((a) => a.wave))].sort((a, b) => a - b);

  return (
    <div className="flex h-full gap-6">
      {/* Left: Plan Builder */}
      <div className="w-80 shrink-0 space-y-4">
        <h2 className="text-2xl font-bold">Agent Panel</h2>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Build Plan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Task description..."
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
            />
            <div className="flex gap-2">
              <Input
                type="number"
                min={1}
                placeholder="Wave"
                value={waveInput}
                onChange={(e) => setWaveInput(e.target.value)}
                className="w-20"
              />
              <Input
                placeholder="Artifact scope (optional)"
                value={scopeInput}
                onChange={(e) => setScopeInput(e.target.value)}
                className="flex-1"
              />
            </div>
            <Button onClick={addTask} disabled={!taskInput.trim()} className="w-full" variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Add Task
            </Button>
          </CardContent>
        </Card>

        {tasks.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tasks ({tasks.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {tasks.map((t, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <span className="mt-0.5 shrink-0 rounded bg-muted px-1.5 py-0.5 text-xs font-mono">
                    W{t.wave}
                  </span>
                  <span className="flex-1 leading-snug">{t.task}</span>
                  <button
                    onClick={() => removeTask(i)}
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <Button
                onClick={handleRunPlan}
                disabled={isRunning || tasks.length === 0}
                className="mt-2 w-full"
              >
                <Play className="mr-2 h-4 w-4" />
                {isRunning ? "Running…" : "Run Plan"}
              </Button>
            </CardContent>
          </Card>
        )}

        {error && (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
        )}
      </div>

      {/* Right: Execution View */}
      <div className="flex-1 min-w-0 overflow-auto space-y-6">
        {agents.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Layers className="h-16 w-16 text-muted-foreground opacity-40" />
            <p className="mt-4 text-muted-foreground">No plan running</p>
            <p className="text-sm text-muted-foreground">Build a plan on the left and click Run</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Execution</h3>
              <Button size="sm" variant="outline" onClick={handleClear} disabled={isRunning}>
                <Trash2 className="mr-1 h-3.5 w-3.5" />
                Clear
              </Button>
            </div>

            {waves.map((waveNum) => {
              const waveAgents = agents.filter((a) => a.wave === waveNum);
              return (
                <div key={waveNum} className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Wave {waveNum}</p>
                  <div className="space-y-2">
                    {waveAgents.map((agent) => (
                      <AgentCard key={agent.id} agent={agent} />
                    ))}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
