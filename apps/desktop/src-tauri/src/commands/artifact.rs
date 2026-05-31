use crate::db::Database;
use chrono::Utc;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Artifact {
    pub id: String,
    pub workspace_id: String,
    pub name: String,
    #[serde(rename = "type")]
    pub artifact_type: String,
    pub path: String,
    pub content: String,
    pub metadata: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArtifactSearchResult {
    pub artifact: Artifact,
    pub highlights: Vec<String>,
    pub score: f64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArtifactInput {
    pub id: Option<String>,
    pub workspace_id: String,
    pub name: String,
    #[serde(rename = "type")]
    pub artifact_type: String,
    pub path: String,
    pub content: String,
    pub metadata: Option<String>,
}

#[tauri::command]
pub fn list_artifacts(db: State<Database>, workspace_id: String) -> Result<Vec<Artifact>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT id, workspace_id, name, type, path, content, metadata, created_at, updated_at
             FROM artifacts WHERE workspace_id = ?1 ORDER BY updated_at DESC",
        )
        .map_err(|e| e.to_string())?;

    let artifacts = stmt
        .query_map(params![workspace_id], |row| {
            Ok(Artifact {
                id: row.get(0)?,
                workspace_id: row.get(1)?,
                name: row.get(2)?,
                artifact_type: row.get(3)?,
                path: row.get(4)?,
                content: row.get(5)?,
                metadata: row.get(6)?,
                created_at: row.get(7)?,
                updated_at: row.get(8)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(artifacts)
}

#[tauri::command]
pub fn get_artifact(db: State<Database>, id: String) -> Result<Artifact, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let artifact = conn
        .query_row(
            "SELECT id, workspace_id, name, type, path, content, metadata, created_at, updated_at
             FROM artifacts WHERE id = ?1",
            params![id],
            |row| {
                Ok(Artifact {
                    id: row.get(0)?,
                    workspace_id: row.get(1)?,
                    name: row.get(2)?,
                    artifact_type: row.get(3)?,
                    path: row.get(4)?,
                    content: row.get(5)?,
                    metadata: row.get(6)?,
                    created_at: row.get(7)?,
                    updated_at: row.get(8)?,
                })
            },
        )
        .map_err(|e| e.to_string())?;

    Ok(artifact)
}

#[tauri::command]
pub fn search_artifacts(
    db: State<Database>,
    workspace_id: String,
    query: String,
) -> Result<Vec<ArtifactSearchResult>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    // Use FTS5 for search
    let mut stmt = conn
        .prepare(
            "SELECT a.id, a.workspace_id, a.name, a.type, a.path, a.content, a.metadata,
                    a.created_at, a.updated_at,
                    snippet(artifacts_fts, 1, '<mark>', '</mark>', '...', 32) as snippet,
                    bm25(artifacts_fts) as score
             FROM artifacts a
             JOIN artifacts_fts fts ON a.rowid = fts.rowid
             WHERE a.workspace_id = ?1 AND artifacts_fts MATCH ?2
             ORDER BY score
             LIMIT 50",
        )
        .map_err(|e| e.to_string())?;

    let results = stmt
        .query_map(params![workspace_id, query], |row| {
            let snippet: String = row.get(9)?;
            let score: f64 = row.get(10)?;

            Ok(ArtifactSearchResult {
                artifact: Artifact {
                    id: row.get(0)?,
                    workspace_id: row.get(1)?,
                    name: row.get(2)?,
                    artifact_type: row.get(3)?,
                    path: row.get(4)?,
                    content: row.get(5)?,
                    metadata: row.get(6)?,
                    created_at: row.get(7)?,
                    updated_at: row.get(8)?,
                },
                highlights: vec![snippet],
                score: -score, // BM25 returns negative scores, lower is better
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(results)
}

#[tauri::command]
pub fn save_artifact(db: State<Database>, artifact: ArtifactInput) -> Result<Artifact, String> {
    let now = Utc::now().to_rfc3339();
    let id = artifact.id.unwrap_or_else(|| Uuid::new_v4().to_string());

    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    // Snapshot current content to versions before overwriting
    let existing_content: Option<String> = conn
        .query_row(
            "SELECT content FROM artifacts WHERE id = ?1",
            params![id],
            |row| row.get(0),
        )
        .ok();

    if let Some(old_content) = existing_content {
        let version_id = Uuid::new_v4().to_string();
        conn.execute(
            "INSERT INTO artifact_versions (id, artifact_id, content, created_by, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5)",
            params![version_id, id, old_content, "system", now],
        )
        .map_err(|e| e.to_string())?;
    }

    conn.execute(
        "INSERT INTO artifacts (id, workspace_id, name, type, path, content, metadata, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
         ON CONFLICT(id) DO UPDATE SET
             name = excluded.name,
             type = excluded.type,
             path = excluded.path,
             content = excluded.content,
             metadata = excluded.metadata,
             updated_at = excluded.updated_at",
        params![
            id,
            artifact.workspace_id,
            artifact.name,
            artifact.artifact_type,
            artifact.path,
            artifact.content,
            artifact.metadata,
            now,
            now
        ],
    )
    .map_err(|e| e.to_string())?;

    drop(conn);
    get_artifact(db, id)
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArtifactVersion {
    pub id: String,
    pub artifact_id: String,
    pub content: String,
    pub created_by: Option<String>,
    pub created_at: String,
}

#[tauri::command]
pub fn get_artifact_history(
    db: State<Database>,
    artifact_id: String,
) -> Result<Vec<ArtifactVersion>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT id, artifact_id, content, created_by, created_at
             FROM artifact_versions WHERE artifact_id = ?1 ORDER BY created_at DESC",
        )
        .map_err(|e| e.to_string())?;

    let versions = stmt
        .query_map(params![artifact_id], |row| {
            Ok(ArtifactVersion {
                id: row.get(0)?,
                artifact_id: row.get(1)?,
                content: row.get(2)?,
                created_by: row.get(3)?,
                created_at: row.get(4)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(versions)
}

#[tauri::command]
pub fn restore_artifact_version(
    db: State<Database>,
    artifact_id: String,
    version_id: String,
) -> Result<Artifact, String> {
    let content = {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        conn.query_row(
            "SELECT content FROM artifact_versions WHERE id = ?1 AND artifact_id = ?2",
            params![version_id, artifact_id],
            |row| row.get::<_, String>(0),
        )
        .map_err(|e| e.to_string())?
    };

    let now = Utc::now().to_rfc3339();
    {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        // Snapshot current before restoring
        let existing: Option<String> = conn
            .query_row("SELECT content FROM artifacts WHERE id = ?1", params![artifact_id], |r| r.get(0))
            .ok();
        if let Some(old) = existing {
            let vid = Uuid::new_v4().to_string();
            conn.execute(
                "INSERT INTO artifact_versions (id, artifact_id, content, created_by, created_at) VALUES (?1,?2,?3,?4,?5)",
                params![vid, artifact_id, old, "restore-snapshot", now],
            ).map_err(|e| e.to_string())?;
        }
        conn.execute(
            "UPDATE artifacts SET content = ?1, updated_at = ?2 WHERE id = ?3",
            params![content, now, artifact_id],
        ).map_err(|e| e.to_string())?;
    }

    get_artifact(db, artifact_id)
}


#[tauri::command]
pub fn delete_artifact(db: State<Database>, artifact_id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM artifacts WHERE id = ?1", params![artifact_id])
        .map_err(|e| e.to_string())?;
    Ok(())
}
