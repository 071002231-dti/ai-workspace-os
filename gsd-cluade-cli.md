# Analisis Strategis GSD-Core untuk Implementasi Claude Code CLI

Berdasarkan analisis mendalam terhadap repository `open-gsd/gsd-core`, berikut adalah strategi komprehensif untuk implementasi di Claude Code CLI:

## 1. ARSITEKTUR SISTEM INTI

GSD adalah **meta-prompting framework** yang mengatasi "context rot" (degradasi kualitas saat context window penuh) melalui pendekatan multi-agen dengan context engineering:

**Pilar Utama:**
- **Fresh Context Per Agent**: Setiap agent mendapat 200K token context baru (hingga 1M untuk model besar)
- **Thin Orchestrators**: Workflow mengkoordinasi agents tanpa melakukan heavy lifting
- **File-Based State**: Semua state hidup di `.planning/` sebagai Markdown + JSON (inspect-able, git-committable)
- **Verification-First**: Code yang "runs" bukan "works" — verify step adalah wajib

## 2. STRATEGI IMPLEMENTASI UNTUK CLAUDE CODE CLI

### A. Instalasi & Setup

```bash
npx @opengsd/gsd-core@latest
claude --dangerously-skip-permissions
```

**Profil Instalasi:**
- `--profile=core` (6 skill dasar: new-project, discuss, plan, execute, verify, ship)
- `--profile=standard` (core + phase management)
- Default (semua 15+ skills)

**Lokasi instalasi Claude Code:**
- Global: `~/.claude/skills/gsd-*/SKILL.md`
- Local: `./.claude/commands/gsd/*.md`

### B. Loop Utama (6 Commands)

```
1. /gsd-new-project
   Input: Deskripsi ide
   Output: PROJECT.md, REQUIREMENTS.md, ROADMAP.md, STATE.md

2. /gsd-discuss-phase N
   Sebelum planning, capture keputusan implementasi
   Output: CONTEXT.md (per-phase user preferences)

3. /gsd-plan-phase N
   Research → plan → verify loop
   Output: PLAN.md files (executable plans)

4. /gsd-execute-phase N
   Parallel waves, fresh context per executor
   Output: Code + atomic commits (SUMMARY.md per plan)

5. /gsd-verify-work N
   Manual acceptance testing + diagnosis
   Output: UAT.md + fix plans

6. /gsd-ship N
   Create PR dari verified work
   Repeat → /gsd-new-milestone
```

## 3. STRUKTUR FILE KRITIS

```
.planning/
├── PROJECT.md           # Vision, constraints
├── REQUIREMENTS.md      # Scoped reqs
├── ROADMAP.md          # Phase breakdown
├── STATE.md            # Living memory, decisions
├── config.json         # Settings (mode, model profiles, gates)
├── research/           # Domain knowledge
├── phases/
│   └── XX-phase-name/
│       ├── XX-CONTEXT.md       # User preferences
│       ├── XX-RESEARCH.md      # Ecosystem research
│       ├── XX-YY-PLAN.md       # Execution plan
│       ├── XX-YY-SUMMARY.md    # Execution outcome
│       └── XX-VERIFICATION.md  # Test results
├── codebase/           # Brownfield mapping (stack, arch, conventions)
└── threads/            # Persistent context threads
```

## 4. INTEGRASI DENGAN CLAUDE CODE SPECIFICS

### A. Settings Integration

File: `~/.claude/settings.json`
```json
{
  "customization": {
    "commandFramework": "custom-commands",
    "skills": [
      { "id": "gsd-workflow", "enabled": true },
      { "id": "gsd-project", "enabled": true },
      { "id": "gsd-quality", "enabled": true },
      { "id": "gsd-context", "enabled": true },
      { "id": "gsd-manage", "enabled": true },
      { "id": "gsd-ideate", "enabled": true }
    ]
  },
  "gsd": {
    "mode": "interactive",
    "modelProfile": "balanced",
    "contextWindow": 200000
  }
}
```

### B. Hook Integration

6 namespace routers (v1.40, #2792) mengurangi token cost eager skill listing dari 2,150→120 tokens:

```
/gsd:workflow     → /gsd-new-project, /gsd-map-codebase, etc.
/gsd:project      → /gsd-roadmap, /gsd-complete-milestone, etc.
/gsd:quality      → /gsd-review, /gsd-code-review, etc.
/gsd:context      → /gsd-settings, /gsd-surface, etc.
/gsd:manage       → /gsd-progress, /gsd-pause-work, etc.
/gsd:ideate       → /gsd-capture, /gsd-thread, etc.
```

### C. Model Profiles

`config.json` atau `~/.claude/settings.json`:
```json
{
  "modelProfiles": {
    "quality": "opus",          # Peneliti, verifier
    "balanced": "sonnet",       # Planners, executors
    "budget": "haiku"           # Minor tasks
  }
}
```

## 5. WORKFLOW INTI YANG HARUS DIIMPLEMENTASIKAN

### Priority 1 (MVP):
- `workflows/new-project.md` (initiation)
- `workflows/plan-phase.md` (research + planning)
- `workflows/execute-phase.md` (parallel execution)
- `workflows/verify-work.md` (verification)

### Priority 2:
- `workflows/discuss-phase.md` (decision capture)
- `workflows/ship.md` (PR creation)
- Agents: researcher, planner, executor, verifier

### Priority 3:
- Advanced agents (debugger, code-reviewer, auditor)
- Multi-phase orchestration
- Context enrichment untuk 1M models

## 6. SECURITY & QUALITY GATES

### Package Legitimacy Gate (v1.42.1):
- Researcher menjalankan `slopcheck install <pkgs> --json`
- Tags packages: `[VERIFIED]`, `[ASSUMED]`, `[SUS]`, `[SLOP]`
- Planner meng-inject `checkpoint:human-verify` sebelum `[ASSUMED]`/`[SUS]` installs
- Executor tidak boleh auto-fix failed installs

### Verification Checkpoints:
```
NEW → PLANNED → READY → EXECUTING → EXECUTED → VERIFIED → SHIPPED
      ↑                             ↑
      └─── Plan checker loop ───────┘ (max 3x iterations)
```

## 7. CONTEXT ENGINEERING PATTERNS

### A. SDK Query vs Legacy CJS
- Modern: `gsd-sdk query init.<workflow> <phase>` → JSON context
- Legacy fallback: `gsd-tools.cjs init <workflow>` (still supported)
- Dispatcher: CommandRoutingHub (bin/lib/command-routing-hub.cjs)

### B. State Locking
```javascript
// Parallel executor safety
// STATE.md.lock dengan O_EXCL atomic creation
// Spin-wait dengan jitter, timeout 10s
```

### C. Wave Execution Model
```
Plan 01 (no deps) ─┐
Plan 02 (no deps) ─┼─ Wave 1 (parallel)
Plan 03 (dep: 01) ─┼─ Wave 2 (sequential wait)
```

## 8. KONFIGURASI KUNCI

File: `.planning/config.json`

```json
{
  "mode": "interactive",
  "modelProfiles": {
    "research": "opus",
    "planning": "sonnet",
    "execution": "sonnet",
    "verification": "opus"
  },
  "workflow": {
    "research": true,
    "plan_check": true,
    "verifier": true
  },
  "parallelization": {
    "enabled": true,
    "maxWaves": 5
  },
  "code_quality": {
    "fallow": { "enabled": false },
    "structural_review": true
  },
  "git": {
    "branching": "feature-branches",
    "atomicCommits": true
  }
}
```

## 9. DOKUMENTASI YANG HARUS DIINTEGRASIKAN

- `docs/USER-GUIDE.md` - Walkthrough end-to-end
- `docs/COMMANDS.md` - Roster lengkap + flags
- `docs/ARCHITECTURE.md` - Orchestration details
- `docs/CONFIGURATION.md` - Config schema lengkap
- `docs/INVENTORY.md` - Authoritative roster (commands, workflows, agents, hooks)

## 10. IMPLEMENTATION ROADMAP

| Phase | Focus | Output |
|-------|-------|--------|
| Phase 1 | MVP Core Loop | /gsd-new-project, /gsd-plan-phase, /gsd-execute-phase |
| Phase 2 | Full Workflow | /gsd-discuss-phase, /gsd-verify-work, /gsd-ship |
| Phase 3 | Advanced | Multi-agent debugging, codebase mapping, audit |
| Phase 4 | Optimization | 1M context handling, MCP integration, cost optimization |

## 11. RISK MITIGATION

**Context Rot:**
- ✅ Solved via fresh context per agent (200K-1M tokens)

**Quality Degradation:**
- ✅ Verify loop + multiple quality gates

**State Loss:**
- ✅ File-based state (.planning/) + git committable

**Hallucinated Dependencies:**
- ✅ slopcheck + human-verify checkpoints

**Parallel Execution Conflicts:**
- ✅ STATE.md.lock + --no-verify commits

---

**Bottom Line:** GSD adalah production-grade orchestration framework untuk multi-agent AI development. Untuk Claude Code CLI, fokus pada (1) state management, (2) context window management, (3) verification gates, dan (4) installer compatibility. Semua tool telah terbukti di Amazon, Google, Shopify, dan Webflow.