use serde::{Deserialize, Serialize};
use std::process::Command;
use std::time::Instant;

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct VerificationCheck {
    pub id: String,
    pub name: String,
    pub description: String,
    pub status: String, // "pending" | "running" | "passed" | "failed"
    pub duration: Option<u64>, // milliseconds
    pub output: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VerificationResult {
    pub checks: Vec<VerificationCheck>,
    pub passed: bool,
    pub total_duration: u64,
}

#[tauri::command]
pub async fn run_verification(
    workspace_path: String,
    mode: String, // "fast" | "standard" | "strict"
) -> Result<VerificationResult, String> {
    let start_time = Instant::now();
    let mut checks = Vec::new();

    // Define checks based on mode
    let check_configs: Vec<(&str, &str, &str, Vec<&str>)> = match mode.as_str() {
        "fast" => vec![
            ("lint", "Lint", "ESLint check", vec!["pnpm", "lint"]),
            ("typecheck", "Type Check", "TypeScript compilation", vec!["pnpm", "typecheck"]),
        ],
        "standard" => vec![
            ("lint", "Lint", "ESLint check", vec!["pnpm", "lint"]),
            ("typecheck", "Type Check", "TypeScript compilation", vec!["pnpm", "typecheck"]),
            ("test", "Tests", "Unit and integration tests", vec!["pnpm", "test"]),
        ],
        "strict" => vec![
            ("lint", "Lint", "ESLint check", vec!["pnpm", "lint"]),
            ("typecheck", "Type Check", "TypeScript compilation", vec!["pnpm", "typecheck"]),
            ("test", "Tests", "Unit and integration tests", vec!["pnpm", "test"]),
            ("build", "Build", "Production build", vec!["pnpm", "build"]),
        ],
        _ => vec![],
    };

    for (id, name, description, command_parts) in check_configs {
        let check_start = Instant::now();

        let output = Command::new(command_parts[0])
            .args(&command_parts[1..])
            .current_dir(&workspace_path)
            .output();

        let duration = check_start.elapsed().as_millis() as u64;

        let check = match output {
            Ok(output) => {
                let passed = output.status.success();
                let stdout = String::from_utf8_lossy(&output.stdout).to_string();
                let stderr = String::from_utf8_lossy(&output.stderr).to_string();
                let combined = format!("{}\n{}", stdout, stderr);

                VerificationCheck {
                    id: id.to_string(),
                    name: name.to_string(),
                    description: description.to_string(),
                    status: if passed { "passed".to_string() } else { "failed".to_string() },
                    duration: Some(duration),
                    output: Some(combined.trim().to_string()),
                }
            }
            Err(e) => VerificationCheck {
                id: id.to_string(),
                name: name.to_string(),
                description: description.to_string(),
                status: "failed".to_string(),
                duration: Some(duration),
                output: Some(format!("Failed to run command: {}", e)),
            },
        };

        checks.push(check);
    }

    let total_duration = start_time.elapsed().as_millis() as u64;
    let passed = checks.iter().all(|c| c.status == "passed");

    Ok(VerificationResult {
        checks,
        passed,
        total_duration,
    })
}
