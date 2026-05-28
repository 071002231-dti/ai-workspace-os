import { useState, useEffect } from "react";
import { useAIProviderStore } from "@/stores/aiProviderStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { CheckCircle, XCircle, Loader2, Eye, EyeOff, Sparkles, RefreshCw } from "lucide-react";

export function SettingsPanel() {
  const {
    providers,
    config,
    isLoading,
    error,
    loadProviders,
    loadConfig,
    saveConfig,
    detectProvider,
    validateApiKey,
    getModels,
    getOllamaModels,
    invoke,
    clearError,
  } = useAIProviderStore();

  const [selectedProvider, setSelectedProvider] = useState("gemini");
  const [apiKey, setApiKey] = useState("");
  const [ollamaBaseUrl, setOllamaBaseUrl] = useState("http://localhost:11434");
  const [selectedModel, setSelectedModel] = useState("");
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "ok" | "fail">("idle");
  const [testMessage, setTestMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [suggestedProvider, setSuggestedProvider] = useState("");

  useEffect(() => {
    loadProviders();
    loadConfig();
  }, []);

  useEffect(() => {
    if (config) {
      setSelectedProvider(config.provider);
      if (config.provider === "ollama") {
        setOllamaBaseUrl(config.apiKey || "http://localhost:11434");
        setApiKey("");
      } else {
        setApiKey(config.apiKey);
      }
      setSelectedModel(config.model);
      loadModels(config.provider, config.provider === "ollama" ? config.apiKey : undefined);
    } else {
      loadModels("gemini");
    }
  }, [config]);

  const loadModels = async (provider: string, ollamaUrl?: string) => {
    if (provider === "ollama") {
      setFetchingModels(true);
      const models = await getOllamaModels(ollamaUrl ?? ollamaBaseUrl);
      setFetchingModels(false);
      setAvailableModels(models);
      if (models.length > 0) setSelectedModel(models[0]);
    } else {
      const models = await getModels(provider);
      setAvailableModels(models);
      if (models.length > 0 && !selectedModel) setSelectedModel(models[0]);
    }
  };

  const handleProviderChange = async (provider: string) => {
    setSelectedProvider(provider);
    setSelectedModel("");
    setAvailableModels([]);
    if (provider !== "ollama") setApiKey("");
    await loadModels(provider);
  };

  const handleApiKeyChange = async (value: string) => {
    setApiKey(value);
    setShowSuggestion(false);

    // Auto-detect provider from API key pattern
    if (value.length > 10) {
      const detected = await detectProvider(value);
      if (detected && detected !== selectedProvider) {
        setShowSuggestion(true);
        setSuggestedProvider(detected);
      }
    }
  };

  const handleAcceptSuggestion = async () => {
    setSelectedProvider(suggestedProvider);
    setShowSuggestion(false);
    await loadModels(suggestedProvider);
  };

  // For Ollama the "key" stored in DB is the base URL
  const effectiveKey = selectedProvider === "ollama" ? ollamaBaseUrl : apiKey;

  const handleSave = async () => {
    clearError();
    setSaved(false);
    setSaving(true);

    try {
      if (selectedProvider !== "ollama") {
        const isValid = await validateApiKey(selectedProvider, apiKey);
        if (!isValid) {
          alert("Invalid API key format. Please check and try again.");
          setSaving(false);
          return;
        }
      }

      await saveConfig(selectedProvider, effectiveKey, selectedModel);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      console.error("Save failed:", e);
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTestStatus("testing");
    setTestMessage("");
    try {
      if (selectedProvider !== "ollama") {
        const isValid = await validateApiKey(selectedProvider, apiKey);
        if (!isValid) {
          setTestStatus("fail");
          setTestMessage(
            selectedProvider === "anthropic"
              ? "Invalid API key format. Use a key from console.anthropic.com that starts with sk-ant-. A Claude.ai subscription does not provide API access."
              : "Invalid API key format. Please check and try again."
          );
          return;
        }
      }
      await saveConfig(selectedProvider, effectiveKey, selectedModel);
      const reply = await invoke([{ role: "user", content: "Say hello in one sentence." }]);
      setTestStatus("ok");
      setTestMessage(reply);
    } catch (e) {
      setTestStatus("fail");
      setTestMessage(String(e));
    }
  };

  const providerDisplayNames: Record<string, string> = {
    gemini: "Google Gemini",
    anthropic: "Anthropic Claude",
  };

  const providerUrls: Record<string, string> = {
    gemini: "aistudio.google.com",
    anthropic: "console.anthropic.com",
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">Configure your AI provider</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">AI Provider Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Provider Selector */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Provider</label>
            <select
              value={selectedProvider}
              onChange={(e) => handleProviderChange(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {providers.length > 0 ? (
                providers.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.displayName}
                  </option>
                ))
              ) : (
                <>
                  <option value="gemini">Google Gemini</option>
                  <option value="anthropic">Anthropic Claude</option>
                </>
              )}
            </select>
          </div>

          {/* Ollama: Base URL field */}
          {selectedProvider === "ollama" ? (
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Ollama Base URL</label>
              <Input
                type="text"
                placeholder="http://localhost:11434"
                value={ollamaBaseUrl}
                onChange={(e) => setOllamaBaseUrl(e.target.value)}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Default: <span className="font-mono">http://localhost:11434</span>. Make sure Ollama is running (<span className="font-mono">ollama serve</span>).
              </p>
            </div>
          ) : (
            /* API Key for cloud providers */
            <div className="space-y-1.5">
              <label className="text-sm font-medium">API Key</label>
              <div className="relative">
                <Input
                  type={showKey ? "text" : "password"}
                  placeholder={selectedProvider === "anthropic" ? "sk-ant-..." : "AIza..."}
                  value={apiKey}
                  onChange={(e) => handleApiKeyChange(e.target.value)}
                  className="pr-10 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {selectedProvider === "anthropic" ? (
                <p className="text-xs text-muted-foreground">
                  Requires an API key from{" "}
                  <span className="text-primary">console.anthropic.com</span>{" "}
                  (starts with <span className="font-mono">sk-ant-</span>).{" "}
                  A Claude.ai subscription does not give API access.
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Get your key at{" "}
                  <span className="text-primary">{providerUrls[selectedProvider] || "provider website"}</span>
                </p>
              )}
            </div>
          )}

          {/* Auto-detection Suggestion */}
          {showSuggestion && (
            <div className="flex items-start gap-2 rounded-md bg-blue-500/10 p-3 text-sm text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
              <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p>
                  This looks like a {providerDisplayNames[suggestedProvider] || suggestedProvider} API key.
                </p>
                <button
                  onClick={handleAcceptSuggestion}
                  className="mt-1 underline font-medium hover:no-underline"
                >
                  Switch to {providerDisplayNames[suggestedProvider] || suggestedProvider}
                </button>
              </div>
            </div>
          )}

          {/* Model selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Model</label>
              {selectedProvider === "ollama" && (
                <button
                  type="button"
                  onClick={() => loadModels("ollama")}
                  disabled={fetchingModels}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${fetchingModels ? "animate-spin" : ""}`} />
                  {fetchingModels ? "Fetching…" : "Refresh"}
                </button>
              )}
            </div>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              disabled={!selectedProvider || availableModels.length === 0}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
            >
              {fetchingModels ? (
                <option value="">Fetching models from Ollama…</option>
              ) : availableModels.length > 0 ? (
                availableModels.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))
              ) : selectedProvider === "ollama" ? (
                <option value="">No models found — run `ollama pull &lt;model&gt;`</option>
              ) : (
                <option value="">Loading models...</option>
              )}
            </select>
          </div>

          {/* Error */}
          {error && <p className="text-sm text-destructive">{error}</p>}

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button
              onClick={handleSave}
              disabled={saving || isLoading || (!effectiveKey && selectedProvider !== "ollama") || !selectedModel}
              size="sm"
            >
              {saved ? "Saved!" : saving ? "Saving..." : "Save"}
            </Button>
            <Button
              onClick={handleTest}
              disabled={isLoading || !selectedModel || (selectedProvider === "ollama" ? !ollamaBaseUrl : !apiKey)}
              variant="outline"
              size="sm"
            >
              {testStatus === "testing" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  Testing…
                </>
              ) : (
                "Test connection"
              )}
            </Button>
          </div>

          {/* Test result */}
          {testStatus === "ok" && (
            <div className="flex items-start gap-2 rounded-md bg-green-500/10 p-3 text-sm text-green-600 dark:text-green-400">
              <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{testMessage}</span>
            </div>
          )}
          {testStatus === "fail" && (
            <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{testMessage}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
