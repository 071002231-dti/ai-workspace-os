import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";

export interface Agent {
  id: string;
  workspaceId: string;
  coordinatorId: string | null;
  task: string;
  status: "pending" | "running" | "done" | "failed";
  wave: number;
  artifactScope: string | null;
  output: string | null;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
}

export interface TaskDef {
  task: string;
  wave: number;
  artifactScope?: string;
}

interface AgentState {
  agents: Agent[];
  isRunning: boolean;
  error: string | null;

  loadAgents: (workspaceId: string) => Promise<void>;
  runPlan: (workspaceId: string, tasks: TaskDef[], stateContext: string) => Promise<void>;
  clearAgents: (workspaceId: string) => Promise<void>;
}

function buildAgentPrompt(agent: Agent, stateContext: string): string {
  let prompt = `You are a focused subagent completing a scoped task.`;
  if (stateContext.length > 50) {
    prompt += `\n\n[PROJECT CONTEXT]\n${stateContext.slice(0, 1500)}`;
  }
  if (agent.artifactScope) {
    prompt += `\n\nYou may only write to artifact: ${agent.artifactScope}`;
  }
  prompt += `\n\nBe concise. Complete your task and return a summary of exactly what you did.`;
  return prompt;
}

function buildCoordinatorPrompt(agents: Agent[]): string {
  const results = agents
    .map((a) => `Wave ${a.wave} — ${a.task}:\n${a.output ?? "(no output)"}`)
    .join("\n\n");

  return `You are the coordinator. All subagents have completed their tasks.

Agent results:
${results}

Write a concise SUMMARY.md with three sections:
## Accomplished
## Key Decisions
## Next Actions`;
}

export const useAgentStore = create<AgentState>((set, get) => ({
  agents: [],
  isRunning: false,
  error: null,

  loadAgents: async (workspaceId) => {
    try {
      const agents = await invoke<Agent[]>("list_agents", { workspaceId });
      set({ agents });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Failed to load agents" });
    }
  },

  clearAgents: async (workspaceId) => {
    try {
      await invoke("clear_agents", { workspaceId });
      set({ agents: [] });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Failed to clear agents" });
    }
  },

  runPlan: async (workspaceId, tasks, stateContext) => {
    set({ isRunning: true, error: null });

    try {
      // Clear previous run
      await invoke("clear_agents", { workspaceId });

      // Create all agent records up front
      const created: Agent[] = [];
      for (const t of tasks) {
        const agent = await invoke<Agent>("create_agent", {
          workspaceId,
          coordinatorId: null,
          task: t.task,
          wave: t.wave,
          artifactScope: t.artifactScope ?? null,
        });
        created.push(agent);
      }
      set({ agents: created });

      // Group by wave and execute in order
      const waves = [...new Set(created.map((a) => a.wave))].sort((a, b) => a - b);

      for (const waveNum of waves) {
        const waveAgents = get().agents.filter((a) => a.wave === waveNum);

        // Run all agents in this wave in parallel
        await Promise.all(
          waveAgents.map(async (agent) => {
            const startedAt = new Date().toISOString();
            const running = await invoke<Agent>("update_agent", {
              agentId: agent.id,
              update: { status: "running", startedAt, output: null, endedAt: null },
            });
            set((s) => ({ agents: s.agents.map((a) => (a.id === running.id ? running : a)) }));

            try {
              const output = await invoke<string>("invoke_ai", {
                messages: [{ role: "user", content: agent.task }],
                systemPrompt: buildAgentPrompt(agent, stateContext),
                workspaceId,
                phase: "agents",
              });

              const endedAt = new Date().toISOString();
              const done = await invoke<Agent>("update_agent", {
                agentId: agent.id,
                update: { status: "done", output, startedAt, endedAt },
              });
              set((s) => ({ agents: s.agents.map((a) => (a.id === done.id ? done : a)) }));
            } catch (err) {
              const endedAt = new Date().toISOString();
              const failed = await invoke<Agent>("update_agent", {
                agentId: agent.id,
                update: {
                  status: "failed",
                  output: err instanceof Error ? err.message : String(err),
                  startedAt,
                  endedAt,
                },
              });
              set((s) => ({ agents: s.agents.map((a) => (a.id === failed.id ? failed : a)) }));
            }
          })
        );
      }

      // Coordinator aggregation: generate SUMMARY.md
      const finalAgents = get().agents;
      try {
        const summary = await invoke<string>("invoke_ai", {
          messages: [{ role: "user", content: "Generate the SUMMARY.md now." }],
          systemPrompt: buildCoordinatorPrompt(finalAgents),
          workspaceId,
          phase: "agents",
        });

        await invoke("save_artifact", {
          artifact: {
            workspaceId,
            name: "SUMMARY.md",
            type: "summary",
            path: "agents/SUMMARY.md",
            content: summary,
            metadata: JSON.stringify({ generatedAt: new Date().toISOString() }),
          },
        });
      } catch {
        // Non-fatal: plan still ran, summary just missing
      }
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Plan execution failed" });
    } finally {
      set({ isRunning: false });
    }
  },
}));
