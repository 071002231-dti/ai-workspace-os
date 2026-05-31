import { useState } from "react";
import { ChevronDown, ChevronRight, Clock } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { Agent } from "@/stores/agentStore";

interface AgentCardProps {
  agent: Agent;
}

const STATUS_CONFIG = {
  pending: { label: "Pending", className: "bg-muted text-muted-foreground" },
  running: { label: "Running", className: "bg-blue-100 text-blue-700 animate-pulse" },
  done: { label: "Done", className: "bg-green-100 text-green-700" },
  failed: { label: "Failed", className: "bg-red-100 text-red-700" },
} as const;

function duration(startedAt: string | null, endedAt: string | null): string | null {
  if (!startedAt || !endedAt) return null;
  const ms = new Date(endedAt).getTime() - new Date(startedAt).getTime();
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
}

export function AgentCard({ agent }: AgentCardProps) {
  const [outputOpen, setOutputOpen] = useState(false);
  const config = STATUS_CONFIG[agent.status];
  const dur = duration(agent.startedAt, agent.endedAt);

  return (
    <Card className="w-full">
      <CardHeader className="py-3 px-4">
        <div className="flex items-start gap-3">
          <span className={cn("mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium", config.className)}>
            {config.label}
          </span>
          <p className="flex-1 text-sm leading-snug">{agent.task}</p>
          {dur && (
            <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {dur}
            </span>
          )}
        </div>
        {agent.artifactScope && (
          <p className="mt-1 text-xs text-muted-foreground pl-14">scope: {agent.artifactScope}</p>
        )}
      </CardHeader>

      {(agent.status === "done" || agent.status === "failed") && agent.output && (
        <CardContent className="px-4 pb-3 pt-0">
          <button
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => setOutputOpen((v) => !v)}
          >
            {outputOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            Output
          </button>
          {outputOpen && (
            <pre className="mt-2 max-h-48 overflow-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap">
              {agent.output}
            </pre>
          )}
        </CardContent>
      )}
    </Card>
  );
}
