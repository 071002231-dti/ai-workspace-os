import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import type { Workspace, WorkflowPhase } from "../types";

interface WorkspaceState {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  currentPhase: WorkflowPhase;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  loadWorkspaces: () => Promise<void>;
  createWorkspace: (name: string, path: string, template?: string, governanceLevel?: string) => Promise<Workspace>;
  openWorkspace: (id: string) => Promise<void>;
  closeWorkspace: () => void;
  deleteWorkspace: (id: string) => Promise<void>;
  setCurrentPhase: (phase: WorkflowPhase) => Promise<void>;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  currentWorkspace: null,
  currentPhase: "discuss",
  isInitialized: false,
  isLoading: false,
  error: null,

  initialize: async () => {
    try {
      set({ isLoading: true, error: null });
      await invoke("initialize_database");
      await get().loadWorkspaces();
      set({ isInitialized: true, isLoading: false });
    } catch (error) {
      const errorMessage = typeof error === "string"
        ? error
        : error instanceof Error
          ? error.message
          : JSON.stringify(error);
      console.error("Initialize error:", error);
      set({
        error: errorMessage || "Failed to initialize",
        isLoading: false,
      });
    }
  },

  loadWorkspaces: async () => {
    try {
      const workspaces = await invoke<Workspace[]>("list_workspaces");
      set({ workspaces });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load workspaces",
      });
    }
  },

  createWorkspace: async (name: string, path: string, template?: string, governanceLevel?: string) => {
    try {
      set({ isLoading: true, error: null });
      const workspace = await invoke<Workspace>("create_workspace", {
        name,
        path,
        template,
        governanceLevel: governanceLevel ?? "standard",
      });
      set((state) => ({
        workspaces: [...state.workspaces, workspace],
        currentWorkspace: workspace,
        currentPhase: "discuss",
        isLoading: false,
      }));
      return workspace;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to create workspace",
        isLoading: false,
      });
      throw error;
    }
  },

  openWorkspace: async (id: string) => {
    try {
      set({ isLoading: true, error: null });
      const workspace = await invoke<Workspace>("open_workspace", { id });
      set({
        currentWorkspace: workspace,
        currentPhase: workspace.currentPhase || "discuss",
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to open workspace",
        isLoading: false,
      });
    }
  },

  closeWorkspace: () => {
    set({ currentWorkspace: null, currentPhase: "discuss" });
  },

  deleteWorkspace: async (id: string) => {
    try {
      set({ isLoading: true, error: null });
      await invoke("delete_workspace", { id });
      set((state) => ({
        workspaces: state.workspaces.filter((w) => w.id !== id),
        currentWorkspace:
          state.currentWorkspace?.id === id ? null : state.currentWorkspace,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to delete workspace",
        isLoading: false,
      });
    }
  },

  setCurrentPhase: async (phase: WorkflowPhase) => {
    const { currentWorkspace, currentPhase: oldPhase } = get();
    if (!currentWorkspace) return;

    try {
      // Auto-snapshot before transition
      try {
        const { useSnapshotStore } = await import("./snapshotStore");
        const { createSnapshot } = useSnapshotStore.getState();
        await createSnapshot(
          currentWorkspace.id,
          `Auto: ${oldPhase} → ${phase}`,
          "auto",
          oldPhase
        );
      } catch (snapshotError) {
        console.warn("Auto-snapshot failed:", snapshotError);
        // Continue with phase transition even if snapshot fails
      }

      // Auto-commit if git repo exists
      try {
        const { useGitStore } = await import("./gitStore");
        const { loadStatus, addAll, commit } = useGitStore.getState();
        await loadStatus(currentWorkspace.path);
        await addAll(currentWorkspace.path);
        await commit(currentWorkspace.path, `Complete ${oldPhase} phase`, oldPhase);
      } catch (gitError) {
        console.warn("Auto-commit skipped:", gitError);
        // Continue with phase transition even if git fails (not a git repo, etc.)
      }

      // Update phase in database
      await invoke("update_workspace_phase", {
        workspaceId: currentWorkspace.id,
        phase,
      });

      // Start new session for the phase
      const { useSessionStore } = await import("./sessionStore");
      const { startSession } = useSessionStore.getState();
      await startSession(currentWorkspace.id, phase);

      // Auto-create CONTEXT.md for the new phase if it doesn't exist yet
      try {
        const { useArtifactStore } = await import("./artifactStore");
        const { loadArtifacts } = useArtifactStore.getState();
        await loadArtifacts(currentWorkspace.id);
        const contextPath = `${phase}/CONTEXT.md`;
        const contextExists = useArtifactStore.getState().artifacts.some((a) => a.path === contextPath);
        if (!contextExists) {
          await invoke("save_artifact", {
            artifact: {
              workspaceId: currentWorkspace.id,
              name: "CONTEXT.md",
              type: "context",
              path: contextPath,
              content: `# Context: ${phase} Phase\n\n_Add phase-specific preferences, constraints, and notes here._\n`,
              metadata: JSON.stringify({ phase, autoCreated: true }),
            },
          });
          await loadArtifacts(currentWorkspace.id);
        }
      } catch (contextError) {
        console.warn("CONTEXT.md auto-creation failed:", contextError);
      }

      set({ currentPhase: phase });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to update phase",
      });
    }
  },
}));
