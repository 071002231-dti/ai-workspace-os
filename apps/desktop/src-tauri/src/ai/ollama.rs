use super::provider::{AIProvider, AIRequest, AIResponse, Usage};
use async_trait::async_trait;
use serde::{Deserialize, Serialize};

pub struct OllamaProvider;

impl OllamaProvider {
    pub fn new() -> Self {
        Self
    }

    fn resolve_base_url(api_key: &str) -> String {
        let trimmed = api_key.trim();
        if trimmed.is_empty() || !trimmed.starts_with("http") {
            "http://localhost:11434".to_string()
        } else {
            trimmed.trim_end_matches('/').to_string()
        }
    }
}

// Ollama uses OpenAI-compatible /v1/chat/completions
#[derive(Debug, Serialize)]
struct OllamaRequest {
    model: String,
    messages: Vec<OllamaMessage>,
    stream: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    temperature: Option<f32>,
}

#[derive(Debug, Serialize, Deserialize)]
struct OllamaMessage {
    role: String,
    content: String,
}

#[derive(Debug, Deserialize)]
struct OllamaResponse {
    model: String,
    message: OllamaMessage,
    #[serde(default)]
    prompt_eval_count: Option<u32>,
    #[serde(default)]
    eval_count: Option<u32>,
}

// Used for listing installed models
#[derive(Debug, Deserialize)]
pub struct OllamaTagsResponse {
    pub models: Vec<OllamaModelEntry>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct OllamaModelEntry {
    pub name: String,
}

#[async_trait]
impl AIProvider for OllamaProvider {
    fn name(&self) -> &str {
        "ollama"
    }

    fn display_name(&self) -> &str {
        "Ollama (Local)"
    }

    // Returns an empty list — models are fetched dynamically via get_ollama_models command
    fn models(&self) -> Vec<String> {
        vec![]
    }

    async fn validate_api_key(&self, key: &str) -> Result<bool, String> {
        let base_url = Self::resolve_base_url(key);
        let client = reqwest::Client::new();
        // Ping /api/tags to check if Ollama is running
        let res = client
            .get(format!("{}/api/tags", base_url))
            .timeout(std::time::Duration::from_secs(3))
            .send()
            .await;
        match res {
            Ok(r) => Ok(r.status().is_success()),
            Err(_) => Ok(false),
        }
    }

    async fn send_message(&self, api_key: &str, request: AIRequest) -> Result<AIResponse, String> {
        let base_url = Self::resolve_base_url(api_key);

        let mut messages: Vec<OllamaMessage> = Vec::new();

        // Inject system prompt as first message if provided
        if let Some(sys) = &request.system_prompt {
            messages.push(OllamaMessage {
                role: "system".to_string(),
                content: sys.clone(),
            });
        }

        for m in &request.messages {
            messages.push(OllamaMessage {
                role: m.role.clone(),
                content: m.content.clone(),
            });
        }

        let body = OllamaRequest {
            model: request.model.clone(),
            messages,
            stream: false,
            temperature: request.temperature,
        };

        let url = format!("{}/api/chat", base_url);
        let client = reqwest::Client::new();
        let response = client
            .post(&url)
            .json(&body)
            .send()
            .await
            .map_err(|e| format!("Cannot reach Ollama at {}. Is it running? Error: {}", base_url, e))?;

        if !response.status().is_success() {
            let status = response.status();
            let text = response.text().await.unwrap_or_default();
            return Err(format!("Ollama error {}: {}", status, text));
        }

        let ollama_resp: OllamaResponse = response
            .json()
            .await
            .map_err(|e| format!("Failed to parse Ollama response: {}", e))?;

        Ok(AIResponse {
            content: ollama_resp.message.content,
            model: ollama_resp.model,
            usage: Some(Usage {
                input_tokens: ollama_resp.prompt_eval_count.unwrap_or(0),
                output_tokens: ollama_resp.eval_count.unwrap_or(0),
            }),
        })
    }
}

/// Fetch the list of models installed in an Ollama instance.
pub async fn fetch_ollama_models(base_url: &str) -> Result<Vec<String>, String> {
    let url_clean = base_url.trim().trim_end_matches('/');
    let url = if url_clean.is_empty() {
        "http://localhost:11434/api/tags".to_string()
    } else {
        format!("{}/api/tags", url_clean)
    };

    let client = reqwest::Client::new();
    let response = client
        .get(&url)
        .timeout(std::time::Duration::from_secs(5))
        .send()
        .await
        .map_err(|e| format!("Cannot reach Ollama at {}. Make sure Ollama is running (`ollama serve`). Error: {}", url_clean, e))?;

    if !response.status().is_success() {
        return Err(format!("Ollama returned {}", response.status()));
    }

    let tags: OllamaTagsResponse = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse Ollama model list: {}", e))?;

    Ok(tags.models.into_iter().map(|m| m.name).collect())
}
