use crate::db::Database;
use chrono::Utc;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

#[tauri::command]
pub async fn pick_folder(app: tauri::AppHandle) -> Result<Option<String>, String> {
    use tauri_plugin_dialog::DialogExt;
    let folder = app
        .dialog()
        .file()
        .blocking_pick_folder();
    Ok(folder.map(|p| p.to_string()))
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Workspace {
    pub id: String,
    pub name: String,
    pub path: String,
    pub template: Option<String>,
    pub current_phase: String,
    pub governance_level: String,
    pub created_at: String,
    pub updated_at: String,
}

#[tauri::command]
pub fn initialize_database(db: State<Database>) -> Result<(), String> {
    // Database is already initialized in setup
    // This command is for frontend to confirm readiness
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let _: i32 = conn.query_row("SELECT 1", [], |row| row.get(0))
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn list_workspaces(db: State<Database>) -> Result<Vec<Workspace>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT id, name, path, template, current_phase, COALESCE(governance_level, 'standard'), created_at, updated_at
             FROM workspaces ORDER BY updated_at DESC",
        )
        .map_err(|e| e.to_string())?;

    let workspaces = stmt
        .query_map([], |row| {
            Ok(Workspace {
                id: row.get(0)?,
                name: row.get(1)?,
                path: row.get(2)?,
                template: row.get(3)?,
                current_phase: row.get(4)?,
                governance_level: row.get(5)?,
                created_at: row.get(6)?,
                updated_at: row.get(7)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(workspaces)
}

#[tauri::command]
pub fn create_workspace(
    db: State<Database>,
    name: String,
    path: String,
    template: Option<String>,
    governance_level: Option<String>,
) -> Result<Workspace, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();
    let current_phase = "discuss".to_string();
    let governance = governance_level.unwrap_or_else(|| "standard".to_string());

    // Check if path is already used by another workspace
    let path_taken: bool = conn
        .query_row(
            "SELECT COUNT(*) FROM workspaces WHERE path = ?1",
            params![path],
            |row| row.get::<_, i64>(0),
        )
        .unwrap_or(0) > 0;

    if path_taken {
        return Err(format!(
            "Folder \"{}\" is already used by another workspace. Pick a different folder.",
            path
        ));
    }

    conn.execute(
        "INSERT INTO workspaces (id, name, path, template, current_phase, governance_level, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        params![id, name, path, template, current_phase, governance, now, now],
    )
    .map_err(|e| e.to_string())?;

    // Create .planning directory in workspace path
    let planning_dir = std::path::Path::new(&path).join(".planning");
    std::fs::create_dir_all(&planning_dir).map_err(|e| e.to_string())?;

    // Create initial artifact files
    let initial_files = [
        ("CONTEXT.md", "# Project Context\n\n"),
        ("STATE.md", "# Session State\n\n## Current Phase\ndiscuss\n\n## Progress\n\n"),
    ];

    for (filename, content) in initial_files {
        let file_path = planning_dir.join(filename);
        std::fs::write(&file_path, content).map_err(|e| e.to_string())?;
    }

    Ok(Workspace {
        id,
        name,
        path,
        template,
        current_phase,
        governance_level: governance,
        created_at: now.clone(),
        updated_at: now,
    })
}

#[tauri::command]
pub fn open_workspace(db: State<Database>, id: String) -> Result<Workspace, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let workspace = conn
        .query_row(
            "SELECT id, name, path, template, current_phase, COALESCE(governance_level, 'standard'), created_at, updated_at
             FROM workspaces WHERE id = ?1",
            params![id],
            |row| {
                Ok(Workspace {
                    id: row.get(0)?,
                    name: row.get(1)?,
                    path: row.get(2)?,
                    template: row.get(3)?,
                    current_phase: row.get(4)?,
                    governance_level: row.get(5)?,
                    created_at: row.get(6)?,
                    updated_at: row.get(7)?,
                })
            },
        )
        .map_err(|e| e.to_string())?;

    // Update last opened time
    let now = Utc::now().to_rfc3339();
    conn.execute(
        "UPDATE workspaces SET updated_at = ?1 WHERE id = ?2",
        params![now, id],
    )
    .map_err(|e| e.to_string())?;

    Ok(workspace)
}

#[tauri::command]
pub fn delete_workspace(db: State<Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    conn.execute("DELETE FROM workspaces WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
pub fn update_workspace_phase(
    db: State<Database>,
    workspace_id: String,
    phase: String,
) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let now = Utc::now().to_rfc3339();

    conn.execute(
        "UPDATE workspaces SET current_phase = ?1, updated_at = ?2 WHERE id = ?3",
        params![phase, now, workspace_id],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}
