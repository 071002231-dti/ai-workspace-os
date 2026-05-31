import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { PhaseIndicator } from "./PhaseIndicator";
import { Dashboard } from "./Dashboard";
import { TerminalPanel } from "@/features/terminal/TerminalPanel";
import { ApprovalModal } from "@/components/ui/ApprovalModal";
import { useUIStore } from "@/stores/uiStore";
import { cn } from "@/lib/utils";

export function MainLayout() {
  const { sidebarCollapsed } = useUIStore();
  const [terminalCollapsed, setTerminalCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      <ApprovalModal />
      <Sidebar />
      <div
        className={cn(
          "flex flex-1 flex-col transition-all duration-200 min-w-0",
          sidebarCollapsed ? "ml-16" : "ml-64"
        )}
      >
        <header className="flex h-14 shrink-0 items-center justify-between border-b px-6">
          <PhaseIndicator />
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">AI Workspace OS</span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6 min-h-0">
          <Dashboard />
        </main>
        <TerminalPanel
          collapsed={terminalCollapsed}
          onToggle={() => setTerminalCollapsed((v) => !v)}
        />
      </div>
    </div>
  );
}
