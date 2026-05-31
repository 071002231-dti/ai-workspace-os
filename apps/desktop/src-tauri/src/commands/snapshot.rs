use crate::db::Database;
use chrono::Utc;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use serde_json;
use std::collections::HashMap;
use tauri::State;
use uuid::Uuid;

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Snapshot {
    pub id: String,
    pub workspace_id: String,
    pub name: String,
    pub snapshot_type: String, // "auto" | "manual" | "checkpoint"
    pub state: String,         // JSON serialized state
    pub created_at: String,
    pub metadata: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SnapshotState {
    pub phase: String,
    pub artifact_ids: Vec<String>,
    pub session_id: Option<String>,
    #[serde(default)]
    pub artifact_versions: HashMap<String, String>, // artifact_id → version_id at snapshot time
}

#[tauri::command]
pub fn create_snapshot(
    db: State<Database>,
    workspace_id: String,
    name: String,
    snapshot_type: String,
    phase: String,
    metadata: Option<String>,
) -> Result<Snapshot, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();

    // Get all artifact IDs for this workspace
    let mut stmt = conn
        .prepare("SELECT id FROM artifacts WHERE workspace_id = ?1")
        .map_err(|e| e.to_string())?;

    let artifact_ids: Vec<String> = stmt
        .query_map(params![workspace_id], |row| row.get(0))
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    // Get active session ID
    let session_id: Option<String> = conn
        .query_row(
            "SELECT id FROM sessions WHERE workspace_id = ?1 AND status = 'active' LIMIT 1",
            params![workspace_id],
            |row| row.get(0),
        )
        .ok();

    // Capture current content of each artifact as snapshot-time versions
    let mut artifact_version_map: HashMap<String, String> = HashMap::new();
    for artifact_id in &artifact_ids {
        if let Ok(content) = conn.query_row(
            "SELECT content FROM artifacts WHERE id = ?1",
            params![artifact_id],
            |r| r.get::<_, String>(0),
        ) {
            let vid = Uuid::new_v4().to_string();
            conn.execute(
                "INSERT INTO artifact_versions (id, artifact_id, content, created_by, created_at) VALUES (?1,?2,?3,?4,?5)",
                params![vid, artifact_id, content, format!("snapshot:{}", id), now],
            )
            .map_err(|e| e.to_string())?;
            artifact_version_map.insert(artifact_id.clone(), vid);
        }
    }

    // Build state object
    let state_obj = SnapshotState {
        phase,
        artifact_ids,
        session_id,
        artifact_versions: artifact_version_map,
    };
    let state_json = serde_json::to_string(&state_obj).map_err(|e| e.to_string())?;

    // Insert snapshot
    conn.execute(
        "INSERT INTO snapshots (id, workspace_id, name, type, state, created_at, metadata)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        params![id, workspace_id, name, snapshot_type, state_json, now, metadata],
    )
    .map_err(|e| e.to_string())?;

    Ok(Snapshot {
        id,
        workspace_id,
        name,
        snapshot_type,
        state: state_json,
        created_at: now,
        metadata,
    })
}

#[tauri::command]
pub fn list_snapshots(
    db: State<Database>,
    workspace_id: String,
) -> Result<Vec<Snapshot>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT id, workspace_id, name, type, state, created_at, metadata
             FROM snapshots WHERE workspace_id = ?1 ORDER BY created_at DESC",
        )
        .map_err(|e| e.to_string())?;

    let snapshots = stmt
        .query_map(params![workspace_id], |row| {
            Ok(Snapshot {
                id: row.get(0)?,
                workspace_id: row.get(1)?,
                name: row.get(2)?,
                snapshot_type: row.get(3)?,
                state: row.get(4)?,
                created_at: row.get(5)?,
                metadata: row.get(6)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(snapshots)
}

#[tauri::command]
pub fn restore_snapshot(
    db: State<Database>,
    snapshot_id: String,
) -> Result<SnapshotState, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let snapshot: Snapshot = conn
        .query_row(
            "SELECT id, workspace_id, name, type, state, created_at, metadata
             FROM snapshots WHERE id = ?1",
            params![snapshot_id],
            |row| {
                Ok(Snapshot {
                    id: row.get(0)?,
                    workspace_id: row.get(1)?,
                    name: row.get(2)?,
                    snapshot_type: row.get(3)?,
                    state: row.get(4)?,
                    created_at: row.get(5)?,
                    metadata: row.get(6)?,
                })
            },
        )
        .map_err(|e| e.to_string())?;

    // Parse state
    let state: SnapshotState =
        serde_json::from_str(&snapshot.state).map_err(|e| e.to_string())?;

    // Restore workspace phase
    let now = Utc::now().to_rfc3339();
    conn.execute(
        "UPDATE workspaces SET current_phase = ?1, updated_at = ?2 WHERE id = ?3",
        params![state.phase, now, snapshot.workspace_id],
    )
    .map_err(|e| e.to_string())?;

    // Restore each artifact to its snapshot-time content
    for (artifact_id, version_id) in &state.artifact_versions {
        let content: Option<String> = conn
            .query_row(
                "SELECT content FROM artifact_versions WHERE id = ?1 AND artifact_id = ?2",
                params![version_id, artifact_id],
                |r| r.get(0),
            )
            .ok();

        if let Some(content) = content {
            // Preserve current state as a pre-restore version for undo
            if let Ok(old) = conn.query_row(
                "SELECT content FROM artifacts WHERE id = ?1",
                params![artifact_id],
                |r| r.get::<_, String>(0),
            ) {
                let vid = Uuid::new_v4().to_string();
                conn.execute(
                    "INSERT INTO artifact_versions (id, artifact_id, content, created_by, created_at) VALUES (?1,?2,?3,?4,?5)",
                    params![vid, artifact_id, old, "pre-restore", now],
                )
                .map_err(|e| e.to_string())?;
            }
            conn.execute(
                "UPDATE artifacts SET content = ?1, updated_at = ?2 WHERE id = ?3",
                params![content, now, artifact_id],
            )
            .map_err(|e| e.to_string())?;
        }
    }

    Ok(state)
}

#[tauri::command]
pub fn delete_snapshot(db: State<Database>, snapshot_id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM snapshots WHERE id = ?1", params![snapshot_id])
        .map_err(|e| e.to_string())?;
    Ok(())
}
