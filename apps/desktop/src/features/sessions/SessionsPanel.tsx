import { useEffect } from "react";
import { History, Clock, CheckCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { cn, formatDate } from "@/lib/utils";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { useSessionStore, type Session } from "@/stores/sessionStore";

export function SessionsPanel() {
  const { currentWorkspace } = useWorkspaceStore();
  const { sessions, isLoading, loadSessions } = useSessionStore();

  useEffect(() => {
    if (currentWorkspace?.id) {
      loadSessions(currentWorkspace.id);
    }
  }, [currentWorkspace?.id, loadSessions]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading sessions...</p>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Session Timeline</h2>
        <div className="text-sm text-muted-foreground">
          {sessions.length} sessions
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        {sessions.map((session, index) => (
          <Card
            key={session.id}
            className={cn(
              session.status === "active" && "border-primary"
            )}
          >
            <CardContent className="py-4">
              <div className="flex items-start gap-4">
                {/* Timeline indicator */}
                <div className="flex flex-col items-center">
                  <StatusIcon status={session.status} />
                  {index < sessions.length - 1 && (
                    <div className="mt-2 h-full w-0.5 bg-border" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium capitalize">
                        {session.phase} Phase
                      </span>
                      <StatusBadge status={session.status} />
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(new Date(session.startedAt))}
                    </span>
                  </div>

                  {session.summary && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      {session.summary}
                    </p>
                  )}

                  {session.endedAt && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Duration:{" "}
                      {Math.round(
                        (new Date(session.endedAt).getTime() - new Date(session.startedAt).getTime()) /
                          60000
                      )}{" "}
                      minutes
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {sessions.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <History className="h-16 w-16 opacity-50" />
          <p className="mt-4">No sessions yet</p>
          <p className="text-sm">Sessions will appear here as you work</p>
        </div>
      )}
    </div>
  );
}

function StatusIcon({ status }: { status: Session["status"] }) {
  switch (status) {
    case "active":
      return (
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Clock className="h-4 w-4" />
        </div>
      );
    case "completed":
      return (
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle className="h-4 w-4" />
        </div>
      );
  }
}

function StatusBadge({ status }: { status: Session["status"] }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs",
        status === "active" && "bg-primary/10 text-primary",
        status === "completed" && "bg-green-100 text-green-700"
      )}
    >
      {status}
    </span>
  );
}
