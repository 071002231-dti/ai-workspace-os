import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { useTerminalStore } from "./terminalStore";

export interface ProviderInfo {
  name: string;
  displayName: string;
  models: string[];
}

export interface AIConfig {
  id?: string;
  provider: string;
  apiKey: string;
  model: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ChatMessage {
  role: string;
  content: string;
}

interface AIProviderState {
  providers: ProviderInfo[];
  config: AIConfig | null;
  isConfigured: boolean;
  isLoading: boolean;
  error: string | null;

  loadProviders: () => Promise<void>;
  loadConfig: () => Promise<void>;
  saveConfig: (provider: string, apiKey: string, model: string) => Promise<void>;
  detectProvider: (apiKey: string) => Promise<string | null>;
  validateApiKey: (provider: string, apiKey: string) => Promise<boolean>;
  getModels: (provider: string) => Promise<string[]>;
  getOllamaModels: (baseUrl?: string) => Promise<string[]>;
  invoke: (messages: ChatMessage[], systemPrompt?: string, workspaceId?: string, phase?: string) => Promise<string>;
  clearError: () => void;
}

export const useAIProviderStore = create<AIProviderState>((set, get) => ({
  providers: [],
  config: null,
  isConfigured: false,
  isLoading: false,
  error: null,

  loadProviders: async () => {
    try {
      const providers = await invoke<ProviderInfo[]>("get_available_providers");
      set({ providers });
    } catch (error) {
      set({ error: String(error) });
    }
  },

  loadConfig: async () => {
    try {
      // Try to get most recent config from any provider
      const config = await invoke<AIConfig | null>("get_ai_config");
      if (config) {
        set({ config, isConfigured: !!config?.apiKey });
      } else {
        // Fallback to old Gemini config for backward compatibility
        try {
          const geminiConfig = await invoke<AIConfig | null>("get_gemini_config");
          if (geminiConfig) {
            set({ config: geminiConfig, isConfigured: !!geminiConfig?.apiKey });
          }
        } catch (e) {
          // No config exists yet, which is fine
          console.log("No AI config found yet");
        }
      }
    } catch (e) {
      // Ignore errors if no config exists yet
      console.log("Failed to load AI config:", e);
    }
  },

  saveConfig: async (provider: string, apiKey: string, model: string) => {
    set({ isLoading: true, error: null });
    try {
      // Use universal save command for all providers
      const config = await invoke<AIConfig>("save_ai_config", {
        provider,
        apiKey,
        model,
      });
      set({ config, isConfigured: true, isLoading: false });
    } catch (e) {
      set({ error: String(e), isLoading: false });
    }
  },

  detectProvider: async (apiKey: string) => {
    try {
      return await invoke<string | null>("detect_provider_from_key", { apiKey });
    } catch (error) {
      console.error("Provider detection failed:", error);
      return null;
    }
  },

  validateApiKey: async (provider: string, apiKey: string) => {
    try {
      return await invoke<boolean>("validate_api_key", { provider, apiKey });
    } catch (error) {
      console.error("API key validation failed:", error);
      return false;
    }
  },

  getModels: async (provider: string) => {
    try {
      return await invoke<string[]>("get_provider_models", { provider });
    } catch (error) {
      set({ error: String(error) });
      return [];
    }
  },

  getOllamaModels: async (baseUrl?: string) => {
    try {
      return await invoke<string[]>("get_ollama_models", { baseUrl: baseUrl ?? null });
    } catch (error) {
      set({ error: String(error) });
      return [];
    }
  },

  invoke: async (messages, systemPrompt, workspaceId, phase) => {
    if (!get().isConfigured) throw new Error("AI provider not configured");

    const { addEntry } = useTerminalStore.getState();
    const lastMsg = messages[messages.length - 1]?.content ?? "";
    const provider = get().config?.provider || "gemini";
    const model = get().config?.model || "unknown";

    addEntry("ai", `→ ${lastMsg.slice(0, 120)}${lastMsg.length > 120 ? "…" : ""}`, model);
    set({ isLoading: true, error: null });

    try {
      // Use the new generic invoke_ai command
      const response = await invoke<string>("invoke_ai", {
        messages,
        systemPrompt,
        workspaceId,
        phase,
      });

      addEntry("ai", `← ${response.slice(0, 200)}${response.length > 200 ? "…" : ""}`, model);
      set({ isLoading: false });
      return response;
    } catch (e) {
      addEntry("error", String(e), provider);
      set({ error: String(e), isLoading: false });
      throw e;
    }
  },

  clearError: () => set({ error: null }),
}));
