import { create } from "zustand";

export type EntryType = "ai" | "system" | "verify" | "error";

export interface TerminalEntry {
  id: string;
  timestamp: string;
  type: EntryType;
  content: string;
  source?: string;
}

interface TerminalState {
  entries: TerminalEntry[];
  filter: EntryType | "all";

  addEntry: (type: EntryType, content: string, source?: string) => void;
  clear: () => void;
  setFilter: (filter: EntryType | "all") => void;
}

export const useTerminalStore = create<TerminalState>((set) => ({
  entries: [],
  filter: "all",

  addEntry: (type, content, source) =>
    set((state) => ({
      entries: [
        ...state.entries,
        {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          type,
          content,
          source,
        },
      ].slice(-500), // keep last 500 entries
    })),

  clear: () => set({ entries: [] }),

  setFilter: (filter) => set({ filter }),
}));
