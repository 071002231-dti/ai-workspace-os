import { useUIStore } from "@/stores/uiStore";
import { ArtifactPanel } from "@/features/artifacts/ArtifactPanel";
import { PlanningPanel } from "@/features/planning/PlanningPanel";
import { VerificationPanel } from "@/features/verification/VerificationPanel";
import { SessionsPanel } from "@/features/sessions/SessionsPanel";
import { SnapshotPanel } from "@/features/snapshots/SnapshotPanel";
import { ShipPanel } from "@/features/shipping/ShipPanel";
import { ChatPanel } from "@/features/ai-provider/ChatPanel";
import { AgentPanel } from "@/features/agents/AgentPanel";
import { SettingsPanel } from "@/features/ai-provider/SettingsPanel";
import { HelpPanel } from "@/features/help/HelpPanel";
import { WorkspaceDashboard } from "@/features/dashboard/WorkspaceDashboard";
import { GovernancePanel } from "@/features/governance/GovernancePanel";

export function Dashboard() {
  const { activePanel } = useUIStore();

  return (
    <div className="h-full">
      {activePanel === "dashboard" && <WorkspaceDashboard />}
      {activePanel === "chat" && <ChatPanel />}
      {activePanel === "agents" && <AgentPanel />}
      {activePanel === "artifacts" && <ArtifactPanel />}
      {activePanel === "planning" && <PlanningPanel />}
      {activePanel === "verification" && <VerificationPanel />}
      {activePanel === "sessions" && <SessionsPanel />}
      {activePanel === "snapshots" && <SnapshotPanel />}
      {activePanel === "ship" && <ShipPanel />}
      {activePanel === "governance" && <GovernancePanel />}
      {activePanel === "settings" && <SettingsPanel />}
      {activePanel === "help" && <HelpPanel />}
    </div>
  );
}
