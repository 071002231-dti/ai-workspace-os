use super::provider::{AIProvider, AIRequest, AIResponse, Message, Usage};
use async_trait::async_trait;
use serde::{Deserialize, Serialize};

pub struct AnthropicProvider {
    base_url: String,
}

impl AnthropicProvider {
    pub fn new() -> Self {
        Self {
            base_url: "https://api.anthropic.com/v1".to_string(),
        }
    }
}

// Anthropic API request/response structs
#[derive(Debug, Serialize)]
struct AnthropicRequest {
    model: String,
    messages: Vec<AnthropicMessage>,
    max_tokens: u32,
    #[serde(skip_serializing_if = "Option::is_none")]
    temperature: Option<f32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    system: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct AnthropicMessage {
    role: String,
    content: String,
}

#[derive(Debug, Deserialize)]
struct AnthropicResponse {
    id: String,
    model: String,
    content: Vec<AnthropicContent>,
    usage: AnthropicUsage,
}

#[derive(Debug, Deserialize)]
struct AnthropicContent {
    #[serde(rename = "type")]
    content_type: String,
    text: String,
}

#[derive(Debug, Deserialize)]
struct AnthropicUsage {
    input_tokens: u32,
    output_tokens: u32,
}

#[async_trait]
impl AIProvider for AnthropicProvider {
    fn name(&self) -> &str {
        "anthropic"
    }

    fn display_name(&self) -> &str {
        "Anthropic Claude"
    }

    fn models(&self) -> Vec<String> {
        vec![
            "claude-sonnet-4-6".to_string(),
            "claude-opus-4-7".to_string(),
            "claude-haiku-4-5".to_string(),
        ]
    }

    async fn validate_api_key(&self, key: &str) -> Result<bool, String> {
        // Anthropic API keys start with "sk-ant-"
        if !key.starts_with("sk-ant-") {
            return Ok(false);
        }

        // Optionally make a test request to verify the key works
        // For now, just check the format
        Ok(key.len() > 20)
    }

    async fn send_message(&self, api_key: &str, request: AIRequest) -> Result<AIResponse, String> {
        let messages: Vec<AnthropicMessage> = request
            .messages
            .iter()
            .map(|m| AnthropicMessage {
                role: m.role.clone(),
                content: m.content.clone(),
            })
            .collect();

        let request_body = AnthropicRequest {
            model: request.model.clone(),
            messages,
            max_tokens: request.max_tokens.unwrap_or(4096),
            temperature: request.temperature,
            system: request.system_prompt,
        };

        let url = format!("{}/messages", self.base_url);

        let client = reqwest::Client::new();
        let response = client
            .post(&url)
            .header("x-api-key", api_key)
            .header("anthropic-version", "2023-06-01")
            .header("content-type", "application/json")
            .json(&request_body)
            .send()
            .await
            .map_err(|e| format!("Network error: {}", e))?;

        if !response.status().is_success() {
            let status = response.status();
            let body = response.text().await.unwrap_or_default();
            if status.as_u16() == 401 {
                return Err(format!(
                    "Anthropic authentication failed (401). Use an API key from console.anthropic.com (starts with sk-ant-). A Claude.ai subscription does not provide API access. Details: {}",
                    body
                ));
            }
            return Err(format!("Anthropic API error {}: {}", status, body));
        }

        let anthropic_response: AnthropicResponse = response
            .json()
            .await
            .map_err(|e| format!("Failed to parse Anthropic response: {}", e))?;

        let text = anthropic_response
            .content
            .iter()
            .find(|c| c.content_type == "text")
            .map(|c| c.text.clone())
            .unwrap_or_default();

        Ok(AIResponse {
            content: text,
            model: anthropic_response.model,
            usage: Some(Usage {
                input_tokens: anthropic_response.usage.input_tokens,
                output_tokens: anthropic_response.usage.output_tokens,
            }),
        })
    }
}
