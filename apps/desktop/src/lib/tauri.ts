import { invoke } from "@tauri-apps/api/core";

export async function invokeCommand<T>(
  command: string,
  args?: Record<string, unknown>
): Promise<T> {
  try {
    return await invoke<T>(command, args);
  } catch (error) {
    console.error(`Command ${command} failed:`, error);
    throw error;
  }
}

// Workspace commands
export const workspaceCommands = {
  list: () => invokeCommand<Workspace[]>("list_workspaces"),
  create: (name: string, path: string, template?: string) =>
    invokeCommand<Workspace>("create_workspace", { name, path, template }),
  open: (id: string) => invokeCommand<Workspace>("open_workspace", { id }),
  delete: (id: string) => invokeCommand<void>("delete_workspace", { id }),
};

// AI Provider commands
export const aiProviderCommands = {
  listModels: () => invokeCommand<GeminiModel[]>("list_gemini_models"),
  getConfig: () => invokeCommand<AiConfig | null>("get_gemini_config"),
  setConfig: (apiKey: string, model: string) =>
    invokeCommand<AiConfig>("set_gemini_config", { apiKey, model }),
  invoke: (
    messages: ChatMessage[],
    systemPrompt?: string,
    workspaceId?: string,
    phase?: string
  ) =>
    invokeCommand<string>("invoke_gemini", {
      messages,
      systemPrompt,
      workspaceId,
      phase,
    }),
};

// Artifact commands
export const artifactCommands = {
  list: (workspaceId: string) =>
    invokeCommand<Artifact[]>("list_artifacts", { workspaceId }),
  get: (id: string) => invokeCommand<Artifact>("get_artifact", { id }),
  search: (workspaceId: string, query: string) =>
    invokeCommand<ArtifactSearchResult[]>("search_artifacts", {
      workspaceId,
      query,
    }),
  save: (artifact: Partial<Artifact>) =>
    invokeCommand<Artifact>("save_artifact", { artifact }),
};

// AI Provider Types
export interface GeminiModel {
  id: string;
  name: string;
  description: string;
}

export interface AiConfig {
  id: string;
  provider: string;
  apiKey: string;
  model: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

// Types
export interface Workspace {
  id: string;
  name: string;
  path: string;
  template?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Artifact {
  id: string;
  workspaceId: string;
  name: string;
  type: string;
  path: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ArtifactSearchResult {
  artifact: Artifact;
  highlights: string[];
  score: number;
}
