use crate::db::Database;
use chrono::Utc;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Session {
    pub id: String,
    pub workspace_id: String,
    pub phase: String,
    pub status: String,
    pub started_at: String,
    pub ended_at: Option<String>,
    pub summary: Option<String>,
}

#[tauri::command]
pub fn create_session(
    db: State<Database>,
    workspace_id: String,
    phase: String,
) -> Result<Session, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();

    // End any active sessions for this workspace
    conn.execute(
        "UPDATE sessions SET status = 'completed', ended_at = ?1
         WHERE workspace_id = ?2 AND status = 'active'",
        params![now, workspace_id],
    )
    .map_err(|e| e.to_string())?;

    // Create new session
    conn.execute(
        "INSERT INTO sessions (id, workspace_id, phase, status, started_at)
         VALUES (?1, ?2, ?3, 'active', ?4)",
        params![id, workspace_id, phase, now],
    )
    .map_err(|e| e.to_string())?;

    Ok(Session {
        id,
        workspace_id,
        phase,
        status: "active".to_string(),
        started_at: now,
        ended_at: None,
        summary: None,
    })
}

#[tauri::command]
pub fn end_session(
    db: State<Database>,
    session_id: String,
    summary: Option<String>,
) -> Result<Session, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let now = Utc::now().to_rfc3339();

    conn.execute(
        "UPDATE sessions SET status = 'completed', ended_at = ?1, summary = ?2
         WHERE id = ?3",
        params![now, summary, session_id],
    )
    .map_err(|e| e.to_string())?;

    let session = conn
        .query_row(
            "SELECT id, workspace_id, phase, status, started_at, ended_at, summary
             FROM sessions WHERE id = ?1",
            params![session_id],
            |row| {
                Ok(Session {
                    id: row.get(0)?,
                    workspace_id: row.get(1)?,
                    phase: row.get(2)?,
                    status: row.get(3)?,
                    started_at: row.get(4)?,
                    ended_at: row.get(5)?,
                    summary: row.get(6)?,
                })
            },
        )
        .map_err(|e| e.to_string())?;

    Ok(session)
}

#[tauri::command]
pub fn list_sessions(
    db: State<Database>,
    workspace_id: String,
) -> Result<Vec<Session>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT id, workspace_id, phase, status, started_at, ended_at, summary
             FROM sessions WHERE workspace_id = ?1 ORDER BY started_at DESC",
        )
        .map_err(|e| e.to_string())?;

    let sessions = stmt
        .query_map(params![workspace_id], |row| {
            Ok(Session {
                id: row.get(0)?,
                workspace_id: row.get(1)?,
                phase: row.get(2)?,
                status: row.get(3)?,
                started_at: row.get(4)?,
                ended_at: row.get(5)?,
                summary: row.get(6)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(sessions)
}

#[tauri::command]
pub fn get_active_session(
    db: State<Database>,
    workspace_id: String,
) -> Result<Option<Session>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let session = conn
        .query_row(
            "SELECT id, workspace_id, phase, status, started_at, ended_at, summary
             FROM sessions WHERE workspace_id = ?1 AND status = 'active'
             ORDER BY started_at DESC LIMIT 1",
            params![workspace_id],
            |row| {
                Ok(Session {
                    id: row.get(0)?,
                    workspace_id: row.get(1)?,
                    phase: row.get(2)?,
                    status: row.get(3)?,
                    started_at: row.get(4)?,
                    ended_at: row.get(5)?,
                    summary: row.get(6)?,
                })
            },
        )
        .ok();

    Ok(session)
}
