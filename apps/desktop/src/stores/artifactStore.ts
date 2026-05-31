import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import type { Artifact } from "../types";

interface ArtifactSearchResult {
  artifact: Artifact;
  highlights: string[];
  score: number;
}

interface ArtifactState {
  artifacts: Artifact[];
  selectedArtifact: Artifact | null;
  searchResults: ArtifactSearchResult[];
  searchQuery: string;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadArtifacts: (workspaceId: string) => Promise<void>;
  selectArtifact: (artifact: Artifact | null) => void;
  searchArtifacts: (workspaceId: string, query: string) => Promise<void>;
  saveArtifact: (artifact: Partial<Artifact>) => Promise<Artifact>;
  deleteArtifact: (artifactId: string) => Promise<void>;
  clearSearch: () => void;
}

export const useArtifactStore = create<ArtifactState>((set) => ({
  artifacts: [],
  selectedArtifact: null,
  searchResults: [],
  searchQuery: "",
  isLoading: false,
  error: null,

  loadArtifacts: async (workspaceId: string) => {
    try {
      set({ isLoading: true, error: null });
      const artifacts = await invoke<Artifact[]>("list_artifacts", {
        workspaceId,
      });
      set({ artifacts, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load artifacts",
        isLoading: false,
      });
    }
  },

  selectArtifact: (artifact: Artifact | null) => {
    set({ selectedArtifact: artifact });
  },

  searchArtifacts: async (workspaceId: string, query: string) => {
    if (!query.trim()) {
      set({ searchResults: [], searchQuery: "" });
      return;
    }

    try {
      set({ isLoading: true, searchQuery: query });
      const results = await invoke<ArtifactSearchResult[]>("search_artifacts", {
        workspaceId,
        query,
      });
      set({ searchResults: results, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Search failed",
        isLoading: false,
      });
    }
  },

  saveArtifact: async (artifact: Partial<Artifact>) => {
    try {
      set({ isLoading: true, error: null });
      const saved = await invoke<Artifact>("save_artifact", { artifact });
      set((state) => {
        const exists = state.artifacts.some((a) => a.id === saved.id);
        return {
          artifacts: exists
            ? state.artifacts.map((a) => (a.id === saved.id ? saved : a))
            : [...state.artifacts, saved],
          selectedArtifact: saved,
          isLoading: false,
        };
      });
      return saved;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to save artifact",
        isLoading: false,
      });
      throw error;
    }
  },

  deleteArtifact: async (artifactId: string) => {
    try {
      set({ isLoading: true, error: null });
      await invoke("delete_artifact", { artifactId });
      set((state) => ({
        artifacts: state.artifacts.filter((a) => a.id !== artifactId),
        selectedArtifact:
          state.selectedArtifact?.id === artifactId ? null : state.selectedArtifact,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to delete artifact",
        isLoading: false,
      });
      throw error;
    }
  },

  clearSearch: () => {
    set({ searchResults: [], searchQuery: "" });
  },
}));
