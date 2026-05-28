import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";

export interface Snapshot {
  id: string;
  workspaceId: string;
  name: string;
  snapshotType: "auto" | "manual" | "checkpoint";
  state: string;
  createdAt: string;
  metadata?: string;
}

interface SnapshotState {
  snapshots: Snapshot[];
  isLoading: boolean;
  error: string | null;

  loadSnapshots: (workspaceId: string) => Promise<void>;
  createSnapshot: (
    workspaceId: string,
    name: string,
    type: "auto" | "manual" | "checkpoint",
    phase: string,
    metadata?: string
  ) => Promise<Snapshot>;
  restoreSnapshot: (snapshotId: string) => Promise<void>;
  deleteSnapshot: (snapshotId: string) => Promise<void>;
}

export const useSnapshotStore = create<SnapshotState>((set) => ({
  snapshots: [],
  isLoading: false,
  error: null,

  loadSnapshots: async (workspaceId: string) => {
    try {
      set({ isLoading: true, error: null });
      const snapshots = await invoke<Snapshot[]>("list_snapshots", { workspaceId });
      set({ snapshots, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load snapshots",
        isLoading: false,
      });
    }
  },

  createSnapshot: async (
    workspaceId: string,
    name: string,
    snapshotType: "auto" | "manual" | "checkpoint",
    phase: string,
    metadata?: string
  ) => {
    try {
      set({ isLoading: true, error: null });
      const snapshot = await invoke<Snapshot>("create_snapshot", {
        workspaceId,
        name,
        snapshotType,
        phase,
        metadata,
      });
      set((state) => ({
        snapshots: [snapshot, ...state.snapshots],
        isLoading: false,
      }));
      return snapshot;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to create snapshot",
        isLoading: false,
      });
      throw error;
    }
  },

  restoreSnapshot: async (snapshotId: string) => {
    try {
      set({ isLoading: true, error: null });
      await invoke("restore_snapshot", { snapshotId });
      set({ isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to restore snapshot",
        isLoading: false,
      });
      throw error;
    }
  },

  deleteSnapshot: async (snapshotId: string) => {
    try {
      set({ isLoading: true, error: null });
      await invoke("delete_snapshot", { snapshotId });
      set((state) => ({
        snapshots: state.snapshots.filter((s) => s.id !== snapshotId),
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to delete snapshot",
        isLoading: false,
      });
    }
  },
}));
