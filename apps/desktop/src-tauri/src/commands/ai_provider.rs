use crate::db::Database;
use chrono::Utc;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct AiConfig {
    pub id: String,
    pub provider: String,
    pub api_key: String,
    pub model: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GeminiModel {
    pub id: String,
    pub name: String,
    pub description: String,
}

// Gemini API request/response structs
#[derive(Debug, Serialize)]
struct GeminiRequest {
    contents: Vec<GeminiContent>,
    #[serde(skip_serializing_if = "Option::is_none")]
    system_instruction: Option<GeminiSystemInstruction>,
    generation_config: GeminiGenerationConfig,
}

#[derive(Debug, Serialize)]
struct GeminiContent {
    role: String,
    parts: Vec<GeminiPart>,
}

#[derive(Debug, Serialize)]
struct GeminiPart {
    text: String,
}

#[derive(Debug, Serialize)]
struct GeminiSystemInstruction {
    parts: Vec<GeminiPart>,
}

#[derive(Debug, Serialize)]
struct GeminiGenerationConfig {
    temperature: f32,
    max_output_tokens: u32,
}

#[derive(Debug, Deserialize)]
struct GeminiResponse {
    candidates: Vec<GeminiCandidate>,
}

#[derive(Debug, Deserialize)]
struct GeminiCandidate {
    content: GeminiResponseContent,
}

#[derive(Debug, Deserialize)]
struct GeminiResponseContent {
    parts: Vec<GeminiResponsePart>,
}

#[derive(Debug, Deserialize)]
struct GeminiResponsePart {
    text: String,
}

#[tauri::command]
pub fn list_gemini_models() -> Vec<GeminiModel> {
    vec![
        GeminiModel {
            id: "gemini-2.0-flash".to_string(),
            name: "Gemini 2.0 Flash".to_string(),
            description: "Fast and efficient, ideal for most tasks".to_string(),
        },
        GeminiModel {
            id: "gemini-2.0-flash-lite".to_string(),
            name: "Gemini 2.0 Flash Lite".to_string(),
            description: "Lightest and fastest, ideal for simple tasks".to_string(),
        },
        GeminiModel {
            id: "gemini-2.5-pro".to_string(),
            name: "Gemini 2.5 Pro".to_string(),
            description: "Most capable, best for complex reasoning and planning".to_string(),
        },
        GeminiModel {
            id: "gemini-2.5-flash".to_string(),
            name: "Gemini 2.5 Flash".to_string(),
            description: "Balanced speed and capability".to_string(),
        },
    ]
}

#[tauri::command]
pub fn set_gemini_config(
    db: State<Database>,
    api_key: String,
    model: String,
) -> Result<AiConfig, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let now = Utc::now().to_rfc3339();

    let existing: Option<String> = conn
        .query_row("SELECT id FROM ai_config WHERE provider = 'gemini'", [], |row| {
            row.get(0)
        })
        .ok();

    let id = existing.unwrap_or_else(|| Uuid::new_v4().to_string());

    conn.execute(
        "INSERT INTO ai_config (id, provider, api_key, model, created_at, updated_at)
         VALUES (?1, 'gemini', ?2, ?3, ?4, ?5)
         ON CONFLICT(id) DO UPDATE SET
             api_key = excluded.api_key,
             model = excluded.model,
             updated_at = excluded.updated_at",
        params![id, api_key, model, now, now],
    )
    .map_err(|e| e.to_string())?;

    Ok(AiConfig {
        id,
        provider: "gemini".to_string(),
        api_key,
        model,
        created_at: now.clone(),
        updated_at: now,
    })
}

#[tauri::command]
pub fn get_gemini_config(db: State<Database>) -> Result<Option<AiConfig>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let result = conn
        .query_row(
            "SELECT id, provider, api_key, model, created_at, updated_at
             FROM ai_config WHERE provider = 'gemini'",
            [],
            |row| {
                Ok(AiConfig {
                    id: row.get(0)?,
                    provider: row.get(1)?,
                    api_key: row.get(2)?,
                    model: row.get(3)?,
                    created_at: row.get(4)?,
                    updated_at: row.get(5)?,
                })
            },
        )
        .ok();

    Ok(result)
}

#[tauri::command]
pub async fn invoke_gemini(
    db: State<'_, Database>,
    messages: Vec<ChatMessage>,
    system_prompt: Option<String>,
    workspace_id: Option<String>,
    phase: Option<String>,
) -> Result<String, String> {
    let (api_key, model) = {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        conn.query_row(
            "SELECT api_key, model FROM ai_config WHERE provider = 'gemini'",
            [],
            |row| Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?)),
        )
        .map_err(|_| "Gemini API not configured. Please set your API key in Settings.".to_string())?
    };

    let contents: Vec<GeminiContent> = messages
        .iter()
        .map(|m| GeminiContent {
            role: if m.role == "assistant" { "model".to_string() } else { m.role.clone() },
            parts: vec![GeminiPart { text: m.content.clone() }],
        })
        .collect();

    let system_instruction = system_prompt.map(|sp| GeminiSystemInstruction {
        parts: vec![GeminiPart { text: sp }],
    });

    let request_body = GeminiRequest {
        contents,
        system_instruction,
        generation_config: GeminiGenerationConfig {
            temperature: 0.7,
            max_output_tokens: 8192,
        },
    };

    let url = format!(
        "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent?key={}",
        model, api_key
    );

    let client = reqwest::Client::new();
    let response = client
        .post(&url)
        .json(&request_body)
        .send()
        .await
        .map_err(|e| format!("Network error: {}", e))?;

    if !response.status().is_success() {
        let status = response.status();
        let body = response.text().await.unwrap_or_default();
        return Err(format!("Gemini API error {}: {}", status, body));
    }

    let gemini_response: GeminiResponse = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse Gemini response: {}", e))?;

    let text = gemini_response
        .candidates
        .first()
        .and_then(|c| c.content.parts.first())
        .map(|p| p.text.clone())
        .unwrap_or_default();

    if let (Some(ws_id), Some(ph)) = (workspace_id, phase) {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        let now = Utc::now().to_rfc3339();
        let conv_id = Uuid::new_v4().to_string();
        let messages_json = serde_json::to_string(&messages).map_err(|e| e.to_string())?;

        conn.execute(
            "INSERT INTO ai_conversations (id, workspace_id, phase, messages, created_at, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![conv_id, ws_id, ph, messages_json, now, now],
        )
        .map_err(|e| e.to_string())?;
    }

    Ok(text)
}

// Multi-provider commands

use crate::ai::{ProviderRegistry, AIRequest, Message as AIMessage, ProviderInfo};
use crate::ai::ollama::fetch_ollama_models;

#[tauri::command]
pub async fn get_ollama_models(base_url: Option<String>) -> Result<Vec<String>, String> {
    let url = base_url.unwrap_or_else(|| "http://localhost:11434".to_string());
    fetch_ollama_models(&url).await
}

#[tauri::command]
pub fn get_available_providers(
    registry: State<'_, ProviderRegistry>,
) -> Result<Vec<ProviderInfo>, String> {
    Ok(registry.list_providers())
}

#[tauri::command]
pub fn get_provider_models(
    registry: State<'_, ProviderRegistry>,
    provider: String,
) -> Result<Vec<String>, String> {
    let p = registry.get(&provider).ok_or("Provider not found")?;
    Ok(p.models())
}

#[tauri::command]
pub fn detect_provider_from_key(
    registry: State<'_, ProviderRegistry>,
    api_key: String,
) -> Result<Option<String>, String> {
    Ok(registry.detect_provider(&api_key))
}

#[tauri::command]
pub async fn validate_api_key(
    registry: State<'_, ProviderRegistry>,
    provider: String,
    api_key: String,
) -> Result<bool, String> {
    let p = registry
        .get(&provider)
        .ok_or("Provider not found")?;
    p.validate_api_key(&api_key).await
}

#[tauri::command]
pub fn save_ai_config(
    db: State<Database>,
    provider: String,
    api_key: String,
    model: String,
) -> Result<AiConfig, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let now = Utc::now().to_rfc3339();

    let existing: Option<String> = conn
        .query_row(
            "SELECT id FROM ai_config WHERE provider = ?1",
            params![provider],
            |row| row.get(0)
        )
        .ok();

    let id = existing.unwrap_or_else(|| Uuid::new_v4().to_string());

    conn.execute(
        "INSERT INTO ai_config (id, provider, api_key, model, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT(id) DO UPDATE SET
             provider = excluded.provider,
             api_key = excluded.api_key,
             model = excluded.model,
             updated_at = excluded.updated_at",
        params![id, provider, api_key, model, now, now],
    )
    .map_err(|e| e.to_string())?;

    Ok(AiConfig {
        id,
        provider,
        api_key,
        model,
        created_at: now.clone(),
        updated_at: now,
    })
}

#[tauri::command]
pub fn get_ai_config(db: State<Database>) -> Result<Option<AiConfig>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    // Get the most recent config from any provider
    let result = conn.query_row(
        "SELECT id, provider, api_key, model, created_at, updated_at
         FROM ai_config ORDER BY updated_at DESC LIMIT 1",
        [],
        |row| {
            Ok(AiConfig {
                id: row.get(0)?,
                provider: row.get(1)?,
                api_key: row.get(2)?,
                model: row.get(3)?,
                created_at: row.get(4)?,
                updated_at: row.get(5)?,
            })
        },
    )
    .ok();

    Ok(result)
}

#[tauri::command]
pub fn get_ai_config_by_provider(
    db: State<Database>,
    provider: String,
) -> Result<Option<AiConfig>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let result = conn.query_row(
        "SELECT id, provider, api_key, model, created_at, updated_at
         FROM ai_config WHERE provider = ?1",
        params![provider],
        |row| {
            Ok(AiConfig {
                id: row.get(0)?,
                provider: row.get(1)?,
                api_key: row.get(2)?,
                model: row.get(3)?,
                created_at: row.get(4)?,
                updated_at: row.get(5)?,
            })
        },
    )
    .ok();

    Ok(result)
}

#[tauri::command]
pub async fn invoke_ai(
    db: State<'_, Database>,
    registry: State<'_, ProviderRegistry>,
    messages: Vec<ChatMessage>,
    system_prompt: Option<String>,
    workspace_id: Option<String>,
    phase: Option<String>,
) -> Result<String, String> {
    // Get configured provider from database
    let (provider_name, api_key, model) = {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        conn.query_row(
            "SELECT provider, api_key, model FROM ai_config WHERE provider IS NOT NULL ORDER BY updated_at DESC LIMIT 1",
            [],
            |row| Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?, row.get::<_, String>(2)?)),
        )
        .map_err(|_| "No AI provider configured. Please set your API key in Settings.".to_string())?
    };

    // Get provider from registry
    let provider = registry
        .get(&provider_name)
        .ok_or(format!("Provider '{}' not found", provider_name))?;

    // Convert messages to AI format
    let ai_messages: Vec<AIMessage> = messages
        .iter()
        .map(|m| AIMessage {
            role: m.role.clone(),
            content: m.content.clone(),
        })
        .collect();

    // Create AI request
    let request = AIRequest {
        model,
        messages: ai_messages,
        temperature: Some(0.7),
        max_tokens: Some(8192),
        system_prompt,
    };

    // Send message via provider
    let response = provider.send_message(&api_key, request).await?;

    // Save conversation to database if workspace_id and phase provided
    if let (Some(ws_id), Some(ph)) = (workspace_id, phase) {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        let now = Utc::now().to_rfc3339();
        let conv_id = Uuid::new_v4().to_string();
        let messages_json = serde_json::to_string(&messages).map_err(|e| e.to_string())?;

        conn.execute(
            "INSERT INTO ai_conversations (id, workspace_id, phase, messages, created_at, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![conv_id, ws_id, ph, messages_json, now, now],
        )
        .map_err(|e| e.to_string())?;
    }

    Ok(response.content)
}

#[tauri::command]
pub fn save_conversation(
    db: State<Database>,
    workspace_id: String,
    phase: String,
    messages: String,
) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let now = Utc::now().to_rfc3339();

    let existing_id: Option<String> = conn
        .query_row(
            "SELECT id FROM ai_conversations WHERE workspace_id = ?1 AND phase = ?2 ORDER BY updated_at DESC LIMIT 1",
            params![workspace_id, phase],
            |row| row.get(0),
        )
        .ok();

    if let Some(id) = existing_id {
        conn.execute(
            "UPDATE ai_conversations SET messages = ?1, updated_at = ?2 WHERE id = ?3",
            params![messages, now, id],
        )
        .map_err(|e| e.to_string())?;
    } else {
        use uuid::Uuid;
        let id = Uuid::new_v4().to_string();
        conn.execute(
            "INSERT INTO ai_conversations (id, workspace_id, phase, messages, created_at, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![id, workspace_id, phase, messages, now, now],
        )
        .map_err(|e| e.to_string())?;
    }

    Ok(())
}

#[tauri::command]
pub fn get_conversation(
    db: State<Database>,
    workspace_id: String,
    phase: String,
) -> Result<Option<String>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let messages: Option<String> = conn
        .query_row(
            "SELECT messages FROM ai_conversations WHERE workspace_id = ?1 AND phase = ?2 ORDER BY updated_at DESC LIMIT 1",
            params![workspace_id, phase],
            |row| row.get(0),
        )
        .ok();

    Ok(messages)
}
