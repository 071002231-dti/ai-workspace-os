mod ai;
mod commands;
mod db;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            // Initialize database
            let app_dir = app.path().app_data_dir().expect("Failed to get app data dir");
            std::fs::create_dir_all(&app_dir).expect("Failed to create app data dir");

            let db_path = app_dir.join("aiworkspace.db");
            let db = db::Database::new(&db_path).expect("Failed to initialize database");
            app.manage(db);

            // Initialize provider registry
            let registry = ai::ProviderRegistry::new();
            app.manage(registry);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::workspace::initialize_database,
            commands::workspace::list_workspaces,
            commands::workspace::create_workspace,
            commands::workspace::open_workspace,
            commands::workspace::delete_workspace,
            commands::workspace::update_workspace_phase,
            commands::workspace::pick_folder,
            commands::artifact::list_artifacts,
            commands::artifact::get_artifact,
            commands::artifact::search_artifacts,
            commands::artifact::save_artifact,
            commands::artifact::get_artifact_history,
            commands::artifact::restore_artifact_version,
            commands::artifact::delete_artifact,
            commands::ai_provider::list_gemini_models,
            commands::ai_provider::set_gemini_config,
            commands::ai_provider::get_gemini_config,
            commands::ai_provider::invoke_gemini,
            commands::ai_provider::get_available_providers,
            commands::ai_provider::get_provider_models,
            commands::ai_provider::detect_provider_from_key,
            commands::ai_provider::validate_api_key,
            commands::ai_provider::invoke_ai,
            commands::ai_provider::save_ai_config,
            commands::ai_provider::get_ai_config,
            commands::ai_provider::get_ai_config_by_provider,
            commands::ai_provider::get_ollama_models,
            commands::session::create_session,
            commands::session::end_session,
            commands::session::list_sessions,
            commands::session::get_active_session,
            commands::verification::run_verification,
            commands::snapshot::create_snapshot,
            commands::snapshot::list_snapshots,
            commands::snapshot::restore_snapshot,
            commands::snapshot::delete_snapshot,
            commands::git::git_status,
            commands::git::git_add_all,
            commands::git::git_commit,
            commands::git::git_init,
            commands::git::git_log,
            commands::agent::create_agent,
            commands::agent::list_agents,
            commands::agent::update_agent,
            commands::agent::clear_agents,
            commands::governance::create_approval_request,
            commands::governance::list_approval_requests,
            commands::governance::resolve_approval,
            commands::governance::check_requires_approval,
            commands::ai_provider::save_conversation,
            commands::ai_provider::get_conversation,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
