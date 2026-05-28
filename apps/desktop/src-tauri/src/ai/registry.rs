use super::anthropic::AnthropicProvider;
use super::gemini::GeminiProvider;
use super::ollama::OllamaProvider;
use super::provider::{AIProvider, ProviderInfo};
use std::collections::HashMap;

pub struct ProviderRegistry {
    providers: HashMap<String, Box<dyn AIProvider>>,
}

impl ProviderRegistry {
    pub fn new() -> Self {
        let mut providers: HashMap<String, Box<dyn AIProvider>> = HashMap::new();
        providers.insert(
            "gemini".to_string(),
            Box::new(GeminiProvider::new()) as Box<dyn AIProvider>,
        );
        providers.insert(
            "anthropic".to_string(),
            Box::new(AnthropicProvider::new()) as Box<dyn AIProvider>,
        );
        providers.insert(
            "ollama".to_string(),
            Box::new(OllamaProvider::new()) as Box<dyn AIProvider>,
        );
        Self { providers }
    }

    pub fn get(&self, name: &str) -> Option<&dyn AIProvider> {
        self.providers.get(name).map(|p| p.as_ref())
    }

    pub fn list_providers(&self) -> Vec<ProviderInfo> {
        self.providers
            .values()
            .map(|p| ProviderInfo {
                name: p.name().to_string(),
                display_name: p.display_name().to_string(),
                models: p.models(),
            })
            .collect()
    }

    pub fn detect_provider(&self, api_key: &str) -> Option<String> {
        if api_key.starts_with("sk-ant-") {
            Some("anthropic".to_string())
        } else if api_key.starts_with("AIza") {
            Some("gemini".to_string())
        } else if api_key.starts_with("sk-") && api_key.len() > 40 {
            // OpenAI pattern for future
            Some("openai".to_string())
        } else {
            None
        }
    }
}

impl Default for ProviderRegistry {
    fn default() -> Self {
        Self::new()
    }
}
