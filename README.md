# AI Workspace OS — Project Overview

**Vision**: Local-first, AI-native engineering workspace for macOS that brings GSD workflow (Discuss → Plan → Execute → Verify → Ship) into a native desktop application.

**Status**: v0.3.0, ~100% complete across all 5 phases

---

## What It Is

A Tauri 2.0 desktop app that gives engineers a structured environment to work with AI on software projects. Instead of raw chat, it provides:
- **Phase-gated workflow** — forces DISCUSS → PLAN → EXECUTE → VERIFY → SHIP progression
- **Persistent artifacts** — plans, code, decisions are stored as versioned files with diff/history
- **Context recovery** — snapshots + session summaries prevent context rot across sessions
- **Multi-provider AI** — Gemini, Claude (Anthropic), Ollama (local) — switchable per workspace
- **Multi-agent execution** — coordinator spawns parallel subagents by wave, merges outputs
- **Governance & approval** — hard-stop operations require human approval based on workspace policy

---

## Tech Stack

| Layer | Technology |
|---|---|
| Desktop runtime | Tauri 2.0 (Rust backend) |
| Frontend | React + TypeScript + Vite |
| UI components | Tailwind CSS + shadcn/ui + Radix UI |
| Global state | Zustand |
| Database | SQLite via rusqlite (Tauri backend) |
| Monorepo | pnpm workspaces + Turborepo |

---

## Repository Structure

```
ai-workspace-os/
├── apps/desktop/
│   ├── src/                    # React frontend
│   │   ├── components/layout/  # MainLayout, Sidebar, Dashboard
│   │   ├── components/ui/      # Button, Card, Input, Dialog, ApprovalModal
│   │   ├── features/           # Feature panels per domain
│   │   │   ├── ai-provider/    # ChatPanel, SettingsPanel
│   │   │   ├── agents/         # AgentPanel, AgentCard
│   │   │   ├── artifacts/      # ArtifactPanel, ArtifactViewer
│   │   │   ├── dashboard/      # WorkspaceDashboard
│   │   │   ├── governance/     # GovernancePanel
│   │   │   ├── planning/       # PlanningPanel
│   │   │   ├── sessions/       # SessionsPanel
│   │   │   ├── shipping/       # ShipPanel
│   │   │   ├── snapshots/      # SnapshotPanel
│   │   │   ├── terminal/       # TerminalPanel
│   │   │   ├── verification/   # VerificationPanel
│   │   │   └── workspace/      # WorkspaceSelector, CreateWorkspaceWizard
│   │   └── stores/             # Zustand stores (12 stores)
│   └── src-tauri/src/          # Rust backend
│       ├── commands/           # 11 command modules (60+ commands)
│       ├── ai/                 # AI provider abstraction (Gemini, Anthropic, Ollama)
│       └── db/                 # SQLite schema (10 tables)
└── .planning/                  # GSD planning state (this directory)
```

---

## Key Constraints

- **macOS first**, Windows packaging optional future work
- **API keys stored in SQLite via Tauri backend** — never exposed to JS/browser context
- **No network calls from frontend** — all AI and external calls go through Rust commands
- **Hard-stop operations** require human approval: workspace delete, artifact delete, phase transitions (strict), credential changes

---

## Success Metrics

- [x] All 5 workflow phases fully functional end-to-end
- [x] Context recovery works across cold restarts (snapshot restore + CONTEXT.md injection)
- [x] Multi-agent execution (Phase 4) with parallel subagent spawning via wave model
- [x] Governance/approval modal for hard-stop operations (Phase 5)
- [ ] Cross-platform build (macOS + Windows) via CI — optional future work
