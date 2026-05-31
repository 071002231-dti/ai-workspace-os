import {
  FolderOpen,
  FileText,
  CheckSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  History,
  MessageSquare,
  HelpCircle,
  Bot,
  Shield,
} from "lucide-react";
import { useUIStore } from "@/stores/uiStore";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  panel: "dashboard" | "artifacts" | "planning" | "verification" | "sessions" | "agents" | "chat" | "settings" | "help" | "governance";
}

const navItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, panel: "dashboard" },
  { id: "chat", label: "AI Chat", icon: MessageSquare, panel: "chat" },
  { id: "agents", label: "Agents", icon: Bot, panel: "agents" },
  { id: "artifacts", label: "Artifacts", icon: FileText, panel: "artifacts" },
  { id: "planning", label: "Planning", icon: CheckSquare, panel: "planning" },
  { id: "sessions", label: "Sessions", icon: History, panel: "sessions" },
  { id: "governance", label: "Governance", icon: Shield, panel: "governance" },
];

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, activePanel, setActivePanel } = useUIStore();
  const { currentWorkspace, closeWorkspace } = useWorkspaceStore();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-full flex-col border-r bg-background transition-all duration-200",
        sidebarCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b px-4">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-primary" />
            <span className="font-semibold truncate max-w-[140px]">
              {currentWorkspace?.name || "Workspace"}
            </span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className={cn(sidebarCollapsed && "mx-auto")}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePanel === item.panel;

          return (
            <button
              key={item.id}
              onClick={() => setActivePanel(item.panel)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                sidebarCollapsed && "justify-center px-2"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t p-2 space-y-1">
        <button
          onClick={() => setActivePanel("help")}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
            activePanel === "help"
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            sidebarCollapsed && "justify-center px-2"
          )}
        >
          <HelpCircle className="h-5 w-5 shrink-0" />
          {!sidebarCollapsed && <span>Help</span>}
        </button>
        <button
          onClick={() => setActivePanel("settings")}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
            activePanel === "settings"
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            sidebarCollapsed && "justify-center px-2"
          )}
        >
          <Settings className="h-5 w-5 shrink-0" />
          {!sidebarCollapsed && <span>Settings</span>}
        </button>
        <button
          onClick={closeWorkspace}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
            sidebarCollapsed && "justify-center px-2"
          )}
        >
          <FolderOpen className="h-5 w-5 shrink-0" />
          {!sidebarCollapsed && <span>Close Workspace</span>}
        </button>
      </div>
    </aside>
  );
}
