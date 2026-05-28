import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";

export interface Session {
  id: string;
  workspaceId: string;
  phase: string;
  status: "active" | "completed";
  startedAt: string;
  endedAt?: string;
  summary?: string;
}

interface SessionState {
  sessions: Session[];
  activeSession: Session | null;
  isLoading: boolean;
  error: string | null;

  loadSessions: (workspaceId: string) => Promise<void>;
  startSession: (workspaceId: string, phase: string) => Promise<Session>;
  endSession: (sessionId: string, summary?: string) => Promise<void>;
  getActiveSession: (workspaceId: string) => Promise<void>;
}

export const useSessionStore = create<SessionState>((set) => ({
  sessions: [],
  activeSession: null,
  isLoading: false,
  error: null,

  loadSessions: async (workspaceId: string) => {
    try {
      set({ isLoading: true, error: null });
      const sessions = await invoke<Session[]>("list_sessions", { workspaceId });
      set({ sessions, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load sessions",
        isLoading: false,
      });
    }
  },

  startSession: async (workspaceId: string, phase: string) => {
    try {
      set({ isLoading: true, error: null });
      const session = await invoke<Session>("create_session", { workspaceId, phase });
      set((state) => ({
        sessions: [session, ...state.sessions],
        activeSession: session,
        isLoading: false,
      }));
      return session;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to start session",
        isLoading: false,
      });
      throw error;
    }
  },

  endSession: async (sessionId: string, summary?: string) => {
    try {
      set({ isLoading: true, error: null });
      const session = await invoke<Session>("end_session", { sessionId, summary });
      set((state) => ({
        sessions: state.sessions.map((s) => (s.id === sessionId ? session : s)),
        activeSession: null,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to end session",
        isLoading: false,
      });
    }
  },

  getActiveSession: async (workspaceId: string) => {
    try {
      const session = await invoke<Session | null>("get_active_session", { workspaceId });
      set({ activeSession: session });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Failed to get active session" });
    }
  },
}));
