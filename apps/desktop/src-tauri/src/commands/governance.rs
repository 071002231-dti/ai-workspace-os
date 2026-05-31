use crate::db::Database;
use chrono::Utc;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ApprovalRequest {
    pub id: String,
    pub workspace_id: String,
    pub operation: String,
    pub category: String,
    pub details: String,
    pub status: String,
    pub created_at: String,
    pub resolved_at: Option<String>,
    pub reason: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RequiresApproval {
    pub required: bool,
    pub governance_level: String,
}

#[tauri::command]
pub fn create_approval_request(
    db: State<Database>,
    workspace_id: String,
    operation: String,
    category: String,
    details: String,
) -> Result<ApprovalRequest, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();

    conn.execute(
        "INSERT INTO approval_requests (id, workspace_id, operation, category, details, status, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, 'pending', ?6)",
        params![id, workspace_id, operation, category, details, now],
    )
    .map_err(|e| e.to_string())?;

    Ok(ApprovalRequest {
        id,
        workspace_id,
        operation,
        category,
        details,
        status: "pending".to_string(),
        created_at: now,
        resolved_at: None,
        reason: None,
    })
}

#[tauri::command]
pub fn list_approval_requests(
    db: State<Database>,
    workspace_id: String,
) -> Result<Vec<ApprovalRequest>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT id, workspace_id, operation, category, details, status, created_at, resolved_at, reason
             FROM approval_requests WHERE workspace_id = ?1
             ORDER BY created_at DESC LIMIT 50",
        )
        .map_err(|e| e.to_string())?;

    let requests = stmt
        .query_map(params![workspace_id], |row| {
            Ok(ApprovalRequest {
                id: row.get(0)?,
                workspace_id: row.get(1)?,
                operation: row.get(2)?,
                category: row.get(3)?,
                details: row.get(4)?,
                status: row.get(5)?,
                created_at: row.get(6)?,
                resolved_at: row.get(7)?,
                reason: row.get(8)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(requests)
}

#[tauri::command]
pub fn resolve_approval(
    db: State<Database>,
    approval_id: String,
    approved: bool,
    reason: Option<String>,
) -> Result<ApprovalRequest, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let now = Utc::now().to_rfc3339();
    let status = if approved { "approved" } else { "denied" };

    conn.execute(
        "UPDATE approval_requests SET status = ?1, resolved_at = ?2, reason = ?3 WHERE id = ?4",
        params![status, now, reason, approval_id],
    )
    .map_err(|e| e.to_string())?;

    let request = conn
        .query_row(
            "SELECT id, workspace_id, operation, category, details, status, created_at, resolved_at, reason
             FROM approval_requests WHERE id = ?1",
            params![approval_id],
            |row| {
                Ok(ApprovalRequest {
                    id: row.get(0)?,
                    workspace_id: row.get(1)?,
                    operation: row.get(2)?,
                    category: row.get(3)?,
                    details: row.get(4)?,
                    status: row.get(5)?,
                    created_at: row.get(6)?,
                    resolved_at: row.get(7)?,
                    reason: row.get(8)?,
                })
            },
        )
        .map_err(|e| e.to_string())?;

    Ok(request)
}

#[tauri::command]
pub fn check_requires_approval(
    db: State<Database>,
    workspace_id: String,
    category: String,
) -> Result<RequiresApproval, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;

    let governance_level: String = conn
        .query_row(
            "SELECT COALESCE(governance_level, 'standard') FROM workspaces WHERE id = ?1",
            params![workspace_id],
            |row| row.get(0),
        )
        .unwrap_or_else(|_| "standard".to_string());

    let required = match governance_level.as_str() {
        "lenient" => false,
        "standard" => matches!(
            category.as_str(),
            "workspace_delete" | "artifact_delete" | "credentials"
        ),
        "strict" => true,
        _ => false,
    };

    Ok(RequiresApproval {
        required,
        governance_level,
    })
}
