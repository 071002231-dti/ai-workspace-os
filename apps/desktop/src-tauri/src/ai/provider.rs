use async_trait::async_trait;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Message {
    pub role: String, // "user" | "assistant" | "system"
    pub content: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Usage {
    pub input_tokens: u32,
    pub output_tokens: u32,
}

#[derive(Debug, Clone)]
pub struct AIRequest {
    pub model: String,
    pub messages: Vec<Message>,
    pub temperature: Option<f32>,
    pub max_tokens: Option<u32>,
    pub system_prompt: Option<String>,
}

#[derive(Debug, Clone)]
pub struct AIResponse {
    pub content: String,
    pub model: String,
    pub usage: Option<Usage>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProviderInfo {
    pub name: String,
    pub display_name: String,
    pub models: Vec<String>,
}

#[async_trait]
pub trait AIProvider: Send + Sync {
    /// Returns the provider name (e.g., "gemini", "anthropic")
    fn name(&self) -> &str;

    /// Returns the display name (e.g., "Google Gemini", "Anthropic Claude")
    fn display_name(&self) -> &str;

    /// Returns the list of available models for this provider
    fn models(&self) -> Vec<String>;

    /// Validates an API key by checking its format and optionally making a test request
    async fn validate_api_key(&self, key: &str) -> Result<bool, String>;

    /// Sends a message to the AI provider and returns the response
    async fn send_message(&self, api_key: &str, request: AIRequest) -> Result<AIResponse, String>;
}
