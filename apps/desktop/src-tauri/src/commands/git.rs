use serde::{Deserialize, Serialize};
use std::process::Command;

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GitStatus {
    pub branch: String,
    pub staged_files: Vec<String>,
    pub unstaged_files: Vec<String>,
    pub untracked_files: Vec<String>,
    pub is_clean: bool,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GitCommitResult {
    pub success: bool,
    pub commit_hash: Option<String>,
    pub message: String,
}

#[tauri::command]
pub fn git_status(workspace_path: String) -> Result<GitStatus, String> {
    // Check if git repo
    let is_repo = Command::new("git")
        .args(&["rev-parse", "--is-inside-work-tree"])
        .current_dir(&workspace_path)
        .output()
        .map_err(|e| format!("Git not available: {}", e))?
        .status
        .success();

    if !is_repo {
        return Err("Not a git repository".to_string());
    }

    // Get branch
    let branch_output = Command::new("git")
        .args(&["branch", "--show-current"])
        .current_dir(&workspace_path)
        .output()
        .map_err(|e| e.to_string())?;
    let branch = String::from_utf8_lossy(&branch_output.stdout)
        .trim()
        .to_string();

    // Get status
    let status_output = Command::new("git")
        .args(&["status", "--porcelain"])
        .current_dir(&workspace_path)
        .output()
        .map_err(|e| e.to_string())?;

    let status_lines = String::from_utf8_lossy(&status_output.stdout);
    let mut staged_files = Vec::new();
    let mut unstaged_files = Vec::new();
    let mut untracked_files = Vec::new();

    for line in status_lines.lines() {
        if line.len() < 4 {
            continue;
        }
        let status_code = &line[..2];
        let file = line[3..].to_string();

        match status_code {
            s if s.starts_with('A') || s.starts_with('M') || s.starts_with('D') => {
                staged_files.push(file);
            }
            s if s.ends_with('M') || s.ends_with('D') => {
                unstaged_files.push(file);
            }
            "??" => {
                untracked_files.push(file);
            }
            _ => {}
        }
    }

    let is_clean = staged_files.is_empty()
        && unstaged_files.is_empty()
        && untracked_files.is_empty();

    Ok(GitStatus {
        branch,
        staged_files,
        unstaged_files,
        untracked_files,
        is_clean,
    })
}

#[tauri::command]
pub fn git_add_all(workspace_path: String) -> Result<(), String> {
    let output = Command::new("git")
        .args(&["add", "-A"])
        .current_dir(&workspace_path)
        .output()
        .map_err(|e| e.to_string())?;

    if !output.status.success() {
        return Err(String::from_utf8_lossy(&output.stderr).to_string());
    }

    Ok(())
}

#[tauri::command]
pub fn git_commit(
    workspace_path: String,
    message: String,
    phase: String,
) -> Result<GitCommitResult, String> {
    // Create commit message with phase context
    let full_message = format!("[AI Workspace] {} phase\n\n{}", phase, message);

    let output = Command::new("git")
        .args(&["commit", "-m", &full_message])
        .current_dir(&workspace_path)
        .output()
        .map_err(|e| e.to_string())?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr).to_string();
        return Ok(GitCommitResult {
            success: false,
            commit_hash: None,
            message: stderr,
        });
    }

    // Get commit hash
    let hash_output = Command::new("git")
        .args(&["rev-parse", "HEAD"])
        .current_dir(&workspace_path)
        .output()
        .map_err(|e| e.to_string())?;
    let commit_hash = String::from_utf8_lossy(&hash_output.stdout)
        .trim()
        .to_string();

    Ok(GitCommitResult {
        success: true,
        commit_hash: Some(commit_hash),
        message: "Commit successful".to_string(),
    })
}

#[tauri::command]
pub fn git_init(workspace_path: String) -> Result<(), String> {
    let output = Command::new("git")
        .args(&["init"])
        .current_dir(&workspace_path)
        .output()
        .map_err(|e| e.to_string())?;

    if !output.status.success() {
        return Err(String::from_utf8_lossy(&output.stderr).to_string());
    }

    Ok(())
}

#[tauri::command]
pub fn git_log(workspace_path: String, limit: Option<u32>) -> Result<Vec<String>, String> {
    let limit_str = limit.unwrap_or(10).to_string();
    let output = Command::new("git")
        .args(&["log", "--oneline", &format!("-{}", limit_str)])
        .current_dir(&workspace_path)
        .output()
        .map_err(|e| e.to_string())?;

    if !output.status.success() {
        return Err(String::from_utf8_lossy(&output.stderr).to_string());
    }

    let commits: Vec<String> = String::from_utf8_lossy(&output.stdout)
        .lines()
        .map(|s| s.to_string())
        .collect();

    Ok(commits)
}
