import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";

export interface GitStatus {
  branch: string;
  stagedFiles: string[];
  unstagedFiles: string[];
  untrackedFiles: string[];
  isClean: boolean;
}

interface GitState {
  status: GitStatus | null;
  commits: string[];
  isLoading: boolean;
  error: string | null;

  loadStatus: (workspacePath: string) => Promise<void>;
  addAll: (workspacePath: string) => Promise<void>;
  commit: (workspacePath: string, message: string, phase: string) => Promise<void>;
  initRepo: (workspacePath: string) => Promise<void>;
  loadLog: (workspacePath: string, limit?: number) => Promise<void>;
}

export const useGitStore = create<GitState>((set) => ({
  status: null,
  commits: [],
  isLoading: false,
  error: null,

  loadStatus: async (workspacePath: string) => {
    try {
      set({ isLoading: true, error: null });
      const status = await invoke<GitStatus>("git_status", { workspacePath });
      set({ status, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load git status",
        isLoading: false,
        status: null,
      });
    }
  },

  addAll: async (workspacePath: string) => {
    try {
      set({ isLoading: true, error: null });
      await invoke("git_add_all", { workspacePath });
      // Reload status
      const status = await invoke<GitStatus>("git_status", { workspacePath });
      set({ status, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to stage files",
        isLoading: false,
      });
      throw error;
    }
  },

  commit: async (workspacePath: string, message: string, phase: string) => {
    try {
      set({ isLoading: true, error: null });
      const result = await invoke<{ success: boolean; commitHash?: string; message: string }>(
        "git_commit",
        { workspacePath, message, phase }
      );

      if (!result.success) {
        throw new Error(result.message);
      }

      // Reload status and log
      const status = await invoke<GitStatus>("git_status", { workspacePath });
      const commits = await invoke<string[]>("git_log", { workspacePath, limit: 10 });
      set({ status, commits, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to commit",
        isLoading: false,
      });
      throw error;
    }
  },

  initRepo: async (workspacePath: string) => {
    try {
      set({ isLoading: true, error: null });
      await invoke("git_init", { workspacePath });
      const status = await invoke<GitStatus>("git_status", { workspacePath });
      set({ status, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to initialize git",
        isLoading: false,
      });
      throw error;
    }
  },

  loadLog: async (workspacePath: string, limit = 10) => {
    try {
      const commits = await invoke<string[]>("git_log", { workspacePath, limit });
      set({ commits });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load commit log",
      });
    }
  },
}));
