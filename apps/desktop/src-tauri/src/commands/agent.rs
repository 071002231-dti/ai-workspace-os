use crate::db::Database;
use chrono::Utc;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Agent {
    pub id: String,
    pub workspace_id: String,
    pub coordinator_id: Option<String>,
    pub task: String,
    pub status: String, // "pending" | "running" | "done" | "failed"
    pub wave: i64,
    pub artifact_scope: Option<String>,
    pub output: Option<String>,
    pub started_at: Option<String>,
    pub ended_at: Option<String>,
    pub created_at: String,
}

#[tauri::command]
pub fn create_agent(
    db: State<Database>,
    workspace_id: String,
    coordinator_id: Option<String>,
    task: String,
    wave: i64,
    artifact_scope: Option<String>,
) -> Result<Agent, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();

    conn.execute(
        "INSERT INTO agents (id, workspace_id, coordinator_id, task, status, wave, artifact_scope, created_at)
         VALUES (?1, ?2, ?3, ?4, 'pending', ?5, ?6, ?7)",
        params![id, workspace_id, coordinator_id, task, wave, artifact_scope, now],
    )
    .map_err(|e| e.to_string())?;

    Ok(Agent {
        id,
        workspace_id,
        coordinator_id,
        task,
        status: "pending".to_string(),
        wave,
        artifact_scope,
        output: None,
        started_at: None,
        ended_at: None,
        created_at: now,
    })
}

#[tauri::command]
pub fn list_agents(db: State<Database>, workspace_id: String) -> Result<Vec<Agent>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT id, workspace_id, coordinator_id, task, status, wave, artifact_scope,
                    output, started_at, ended_at, created_at
             FROM agents WHERE workspace_id = ?1 ORDER BY wave ASC, created_at ASC",
        )
        .map_err(|e| e.to_string())?;

    let agents = stmt
        .query_map(params![workspace_id], |row| {
            Ok(Agent {
                id: row.get(0)?,
                workspace_id: row.get(1)?,
                coordinator_id: row.get(2)?,
                task: row.get(3)?,
                status: row.get(4)?,
                wave: row.get(5)?,
                artifact_scope: row.get(6)?,
                output: row.get(7)?,
                started_at: row.get(8)?,
                ended_at: row.get(9)?,
                created_at: row.get(10)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(agents)
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AgentUpdate {
    pub status: String,
    pub output: Option<String>,
    pub started_at: Option<String>,
    pub ended_at: Option<String>,
}

#[tauri::command]
pub fn update_agent(
    db: State<Database>,
    agent_id: String,
    update: AgentUpdate,
) -> Result<Agent, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "UPDATE agents SET status = ?1, output = ?2, started_at = ?3, ended_at = ?4 WHERE id = ?5",
        params![
            update.status,
            update.output,
            update.started_at,
            update.ended_at,
            agent_id
        ],
    )
    .map_err(|e| e.to_string())?;

    let agent = conn
        .query_row(
            "SELECT id, workspace_id, coordinator_id, task, status, wave, artifact_scope,
                    output, started_at, ended_at, created_at
             FROM agents WHERE id = ?1",
            params![agent_id],
            |row| {
                Ok(Agent {
                    id: row.get(0)?,
                    workspace_id: row.get(1)?,
                    coordinator_id: row.get(2)?,
                    task: row.get(3)?,
                    status: row.get(4)?,
                    wave: row.get(5)?,
                    artifact_scope: row.get(6)?,
                    output: row.get(7)?,
                    started_at: row.get(8)?,
                    ended_at: row.get(9)?,
                    created_at: row.get(10)?,
                })
            },
        )
        .map_err(|e| e.to_string())?;

    Ok(agent)
}

#[tauri::command]
pub fn clear_agents(db: State<Database>, workspace_id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM agents WHERE workspace_id = ?1", params![workspace_id])
        .map_err(|e| e.to_string())?;
    Ok(())
}
