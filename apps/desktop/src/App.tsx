import { useEffect, useState } from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { useWorkspaceStore } from "./stores/workspaceStore";
import { useAIProviderStore } from "./stores/aiProviderStore";
import { WorkspaceSelector } from "./features/workspace/WorkspaceSelector";

function App() {
  const { currentWorkspace, initialize, isInitialized, error } = useWorkspaceStore();
  const { loadConfig } = useAIProviderStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      await initialize();
      await loadConfig();
      setIsLoading(false);
    };
    init();
  }, [initialize, loadConfig]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mb-4 text-2xl font-semibold">AI Workspace OS</div>
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  if (!isInitialized || error) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center max-w-md p-6">
          <div className="mb-4 text-xl font-semibold text-destructive">
            Failed to initialize
          </div>
          <div className="text-sm text-muted-foreground mb-4">
            {error || "Unknown error occurred"}
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!currentWorkspace) {
    return <WorkspaceSelector />;
  }

  return <MainLayout />;
}

export default App;
