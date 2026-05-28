# AI Workspace OS - Claude Code Instructions

## Project Overview

AI Workspace OS is a local-first, AI-native engineering workspace for macOS built with Tauri 2.0.

## Tech Stack

- **Desktop Runtime**: Tauri 2.0 (Rust backend)
- **Frontend**: React + TypeScript + Vite
- **UI**: Tailwind CSS + shadcn/ui
- **State**: Zustand + TanStack Query
- **Database**: SQLite via tauri-plugin-sql
- **Monorepo**: pnpm workspaces + Turborepo

## Project Structure

```
ai-workspace-os/
├── apps/
│   └── desktop/           # Tauri + React app
│       ├── src/           # React frontend
│       └── src-tauri/     # Rust backend
├── packages/
│   ├── ui/                # Shared UI components
│   ├── orchestration/     # Phase lifecycle
│   ├── artifacts/         # Artifact system
│   ├── verification/      # Verification runner
│   ├── context-engine/    # Snapshots & recovery
│   └── governance/        # Policy engine
└── docs/                  # Documentation
```

## Commands

```bash
pnpm dev          # Start development (Tauri app)
pnpm build        # Build all packages
pnpm lint         # Run linting
pnpm test         # Run tests
pnpm typecheck    # TypeScript checking
```

## Development Guidelines

### Tauri IPC Pattern

Frontend calls Rust backend via `invoke`:

```typescript
import { invoke } from "@tauri-apps/api/core";
const result = await invoke("command_name", { arg1: "value" });
```

Rust command handlers:

```rust
#[tauri::command]
fn command_name(arg1: String) -> Result<SomeType, String> {
    // implementation
}
```

### Database Access

SQLite queries run in Rust backend. Use migrations for schema changes:

```
apps/desktop/src-tauri/migrations/
├── 001_create_workspaces.sql
├── 002_create_artifacts.sql
└── ...
```

### State Management

- **Local component state**: useState
- **Global UI state**: Zustand stores in `src/stores/`
- **Server/persistent data**: TanStack Query

### Hard-Stop Operations

These operations require human approval:
- Credentials/secrets access
- Destructive migrations
- Bulk file deletion (>10 files)
- Production deployment
- Auth system changes

## Naming Conventions

- **Components**: PascalCase (e.g., `WorkspaceManager.tsx`)
- **Stores**: camelCase with Store suffix (e.g., `workspaceStore.ts`)
- **Rust commands**: snake_case (e.g., `create_workspace`)
- **Types**: PascalCase, interfaces prefixed with I for clarity
