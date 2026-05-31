import { create } from "zustand";

type PanelId = "dashboard" | "artifacts" | "planning" | "verification" | "sessions" | "snapshots" | "ship" | "chat" | "agents" | "settings" | "help" | "governance";

interface UIState {
  sidebarCollapsed: boolean;
  activePanels: PanelId[];
  activePanel: PanelId;
  commandPaletteOpen: boolean;
  theme: "light" | "dark" | "system";

  // Actions
  toggleSidebar: () => void;
  setActivePanel: (panel: PanelId) => void;
  togglePanel: (panel: PanelId) => void;
  toggleCommandPalette: () => void;
  setTheme: (theme: "light" | "dark" | "system") => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  activePanels: ["dashboard", "artifacts", "planning"],
  activePanel: "dashboard",
  commandPaletteOpen: false,
  theme: "system",

  toggleSidebar: () => {
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
  },

  setActivePanel: (panel: PanelId) => {
    set({ activePanel: panel });
  },

  togglePanel: (panel: PanelId) => {
    set((state) => {
      const isActive = state.activePanels.includes(panel);
      return {
        activePanels: isActive
          ? state.activePanels.filter((p) => p !== panel)
          : [...state.activePanels, panel],
      };
    });
  },

  toggleCommandPalette: () => {
    set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen }));
  },

  setTheme: (theme: "light" | "dark" | "system") => {
    set({ theme });
  },
}));
