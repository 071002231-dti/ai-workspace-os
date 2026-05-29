# 📖 AI Workspace OS - Complete User Guide

**Welcome to AI Workspace OS!** This guide will walk you through using the application from start to finish.

---

## 🎯 What is AI Workspace OS?

AI Workspace OS is a **local-first, AI-native engineering workspace** that helps you build software projects with AI assistance through a structured workflow:

```
Discuss → Plan → Execute → Verify → Ship
```

**Key Features**:
- ✅ Phase-based workflow (no more scattered AI conversations)
- ✅ Multi-provider AI support (Gemini + Anthropic Claude + **Ollama lokal**)
- ✅ Artifact per-fase — setiap End Session menyimpan `{fase}-summary.md`
- ✅ Artifact versioning (track all AI-generated code)
- ✅ Artifact phase filter (filter by discuss/plan/execute/verify/ship)
- ✅ Automated verification (lint, typecheck, test, build)
- ✅ Snapshot & restore (time-travel for your project)
- ✅ Git integration (auto-commit on phase transitions)
- ✅ Session tracking (complete audit trail)

---

## 🚀 Getting Started

### Prerequisites
- macOS (Tauri 2.0 app)
- Node.js & pnpm (for running the app)
- Git (recommended)
- AI API key (Gemini or Anthropic)

### Launch the App
```bash
# From project root
cd apps/desktop
pnpm dev

# App will open at http://localhost:1420
```

---

## 📋 Complete Workflow Guide

## Phase 0: Initial Setup

### Step 1: First Launch

When you first open the app:
1. **App initializes database** (SQLite)
2. **Shows workspace selector** (no workspaces yet)

### Step 2: Configure AI Provider

Before creating a workspace, configure your AI provider:

1. **Navigate to Settings** (sidebar or dashboard)
2. **Choose Provider**:
   - **Google Gemini** (fast, good for prototyping)
   - **Anthropic Claude** (high quality, best for complex tasks)

3. **Get API Key / Setup**:

   | Provider | Cara mendapatkan | Catatan |
   |---|---|---|
   | **Gemini** | https://aistudio.google.com | Free tier tersedia |
   | **Anthropic** | https://console.anthropic.com | Butuh top-up kredit API — **bukan** akun Claude.ai subscription |
   | **Ollama** | `brew install ollama` | Gratis, offline, jalan di komputer sendiri |

4. **Configure in App**:

   **Gemini / Anthropic:**
   ```
   Provider: [Gemini atau Anthropic]
   API Key:  [Paste key — Gemini: AIza..., Anthropic: sk-ant-...]
   Model:    [Pilih dari dropdown]
   → Klik "Test connection" → Save
   ```

   **Ollama (Local LLM):**
   ```
   Provider:  Ollama (Local)
   Base URL:  http://localhost:11434  (default)
   → Klik "Refresh" untuk load model yang terinstall
   → Pilih model (qwen2.5, deepseek-r1, llama3.2, dll)
   → Klik "Test connection" → Save
   ```

   Setup Ollama pertama kali:
   ```bash
   brew install ollama          # install
   ollama pull qwen2.5          # download model (~4.7 GB)
   ollama serve                 # jalankan server
   ```

5. **Test Connection**:
   - Klik "Test connection"
   - Harus ada respons AI
   - Config tersimpan otomatis jika sukses

**✅ You're ready to create workspaces!**

---

## Phase 1: Create Workspace

### Step 1: Open Workspace Selector

If no workspace is open, you'll see the workspace selector.

### Step 2: Create New Workspace

Click **"Create Workspace"** button:

1. **Choose Template** (6 options):
   - **Web App** - React, Vue, or vanilla JavaScript
   - **SaaS** - Multi-tenant SaaS architecture
   - **Dashboard** - Admin/analytics dashboards
   - **API Backend** - REST or GraphQL APIs
   - **AI Tooling** - AI/ML applications
   - **Blank** - Start from scratch

2. **Name Your Workspace**:
   ```
   Workspace Name: "My Project"
   ```

3. **Pick Location**:
   - Click "Choose Folder"
   - Select project directory
   - **Important**: Pick your actual project folder

4. **Set Governance Level**:
   - **Lenient**: Fast iteration, minimal checks
   - **Standard**: Balanced (recommended)
   - **Strict**: Maximum safety, all checks

5. **Click "Create"**:
   - Workspace created
   - Database entry added
   - Dashboard opens

**✅ Workspace created! Now in DISCUSS phase.**

---

## Phase 2: DISCUSS - Define Requirements

**Purpose**: Clarify what you want to build before writing code.

### What Happens in Discuss Phase:

1. **Open Chat Panel** (sidebar)
2. **Talk to AI about your project**:
   ```
   You: "I want to build a todo app with React and TypeScript"

   AI: "Let me help you clarify the requirements:
        - User authentication needed?
        - Local storage or database?
        - Mobile responsive?
        ..."
   ```

3. **Iterate on Requirements**:
   - Discuss features
   - Clarify tech stack
   - Define user stories
   - Ask questions

4. **AI Saves Key Decisions as Artifacts**:
   - Requirements document
   - Tech stack decisions
   - Architecture notes

### View Artifacts:

1. Click **"Artifacts"** in sidebar
2. See all AI-generated documents:
   - Requirements.md
   - Architecture.md
   - TechStack.md

### When Ready (2 cara):

**Cara 1 — End Session (Recommended)**:
1. Klik tombol **"End Session"** (ikon logout, pojok kanan chat)
2. AI generate ringkasan → disimpan ke `STATE.md` & `discuss-summary.md`
3. Muncul banner: *"Phase discuss selesai. Lanjut ke plan?"*
4. Klik **"→ plan"** → fase berpindah otomatis

**Cara 2 — Klik langsung di phase rail**:
- Klik fase **"Plan"** di bar atas (tampil dengan ring biru)

**✅ Transition: Discuss → Plan**

**What happens automatically**:
- ✅ Snapshot created (state backup)
- ✅ Git commit (if initialized)
- ✅ Session baru dimulai
- ✅ Konteks dari STATE.md dimuat ke sesi berikutnya

---

## Phase 3: PLAN - Create Implementation Plan

**Purpose**: Break down requirements into actionable tasks.

### What Happens in Plan Phase:

1. **Open Planning Panel** (sidebar)
2. **AI Creates Implementation Plan**:
   ```
   You: "Create an implementation plan for the todo app"

   AI generates:
   - Task breakdown
   - File structure
   - Component hierarchy
   - API endpoints
   - Database schema
   ```

3. **Review & Refine Plan**:
   - Edit tasks
   - Add/remove items
   - Prioritize work
   - Clarify dependencies

4. **AI Saves Plan as Artifact**:
   - `PLAN.md` with task list
   - Architecture diagrams (text)
   - Implementation sequence

### View Planning Artifacts:

1. Go to **Artifacts panel**
2. Klik filter pill **"plan"**
3. Lihat `plan-summary.md` dan dokumen lain dari fase ini

### When Ready:

**End Session** → klik **"→ execute"** di banner, atau klik fase **Execute** di phase rail.

**✅ Transition: Plan → Execute**

**What happens automatically**:
- ✅ Snapshot created
- ✅ Git commit ("Complete plan phase")
- ✅ New session started dengan konteks dari plan

---

## Phase 4: EXECUTE - Write Code

**Purpose**: Generate and implement code based on the plan.

### What Happens in Execute Phase:

1. **Open Chat Panel**
2. **Request Code Generation**:
   ```
   You: "Implement the TodoList component from the plan"

   AI generates:
   - Component code
   - Tests
   - Styling
   - Types
   ```

3. **AI Creates Code Artifacts**:
   - Each code block saved as artifact
   - Version tracked automatically
   - Searchable by content

4. **Copy Code to Your Editor**:
   ```
   1. Open artifact in Artifacts panel
   2. Click "Copy" button
   3. Paste into your code editor
   4. Save file in your project
   ```

5. **Iterate & Refine**:
   ```
   You: "Add error handling to this component"

   AI: [Updated version with error handling]
   ```

### Artifact Management:

**View Artifacts**:
- Click **"Artifacts"** panel
- See all generated code
- Search by filename or content

**Version History**:
- Click artifact → "History"
- See all versions
- Restore previous version if needed

**Export Artifacts**:
- Export single artifact
- Export all artifacts as ZIP
- Batch copy to clipboard

### When Ready:

**End Session** → klik **"→ verify"** di banner, atau klik fase **Verify** di phase rail.

**✅ Transition: Execute → Verify**

**What happens automatically**:
- ✅ `execute-summary.md` disimpan sebagai artifact
- ✅ Snapshot created
- ✅ Git commit ("Complete execute phase")
- ✅ New session started

---

## Phase 5: VERIFY - Test & Validate

**Purpose**: Run automated checks before shipping.

### What Happens in Verify Phase:

1. **Open Verification Panel** (sidebar)
2. **Choose Verification Mode**:
   - **Fast**: Lint + Typecheck (~30 sec)
   - **Standard**: + Tests (~2 min)
   - **Strict**: + Build (~5 min)

3. **Run Verification**:
   ```
   Click "Run Verification"

   App runs:
   ✅ pnpm lint       (ESLint checks)
   ✅ pnpm typecheck  (TypeScript compilation)
   ✅ pnpm test       (Jest/Vitest tests) - if Standard/Strict
   ✅ pnpm build      (Production build) - if Strict
   ```

4. **Review Results**:
   ```
   Verification Results:
   ✅ Lint: Passed (0 errors)
   ✅ Typecheck: Passed (0 errors)
   ✅ Test: Passed (15/15 tests)
   ✅ Build: Passed (bundle size: 245 KB)

   Duration: 1m 32s
   Status: ALL CHECKS PASSED ✅
   ```

5. **Fix Issues if Any**:
   ```
   If checks fail:
   1. See detailed error output
   2. Fix in your code editor
   3. Re-run verification
   4. Repeat until all pass
   ```

### Terminal Logs:

**View Real-Time Logs**:
- Click **"Terminal"** or **"Dashboard"**
- See live output from verification
- Scroll through command history

### When Ready:

**End Session** → klik **"→ ship"** di banner, atau klik fase **Ship** di phase rail.

**✅ Transition: Verify → Ship**

**What happens automatically**:
- ✅ `verify-summary.md` disimpan sebagai artifact
- ✅ Snapshot created
- ✅ Git commit ("Complete verify phase")
- ✅ New session started

---

## Phase 6: SHIP - Deploy & Commit

**Purpose**: Finalize and commit your work.

### What Happens in Ship Phase:

1. **Open Ship Panel** (sidebar)
2. **Review Git Status**:
   ```
   Current Branch: main

   Staged Files:
   - src/components/TodoList.tsx
   - src/types/todo.ts
   - tests/TodoList.test.tsx

   Unstaged Files:
   - package.json (modified)

   Untracked Files:
   - .env.local
   ```

3. **Stage All Changes**:
   ```
   Click "Stage All" button

   Or use git commands in terminal:
   $ git add -A
   ```

4. **Create Commit**:
   ```
   Commit Message:
   "Add TodoList component with tests"

   Click "Commit" button

   Or:
   $ git commit -m "Add TodoList component"
   ```

5. **View Commit History**:
   ```
   Recent Commits:
   - abc1234 "Complete ship phase" (2 min ago)
   - def5678 "Complete verify phase" (10 min ago)
   - ghi9012 "Complete execute phase" (30 min ago)
   ```

6. **Push to Remote** (optional):
   ```
   Click "Push" button

   Or:
   $ git push origin main
   ```

### Ship Panel Features:

**Git Status Card**:
- Current branch
- Clean/dirty status
- File counts

**File Lists**:
- Staged files (green)
- Unstaged files (yellow)
- Untracked files (gray)

**Commit Interface**:
- Text input for message
- Enter key support
- Commit button

**Commit History**:
- Recent 10 commits
- Monospace font
- Timestamps

### Initialize Git (if needed):

If project isn't a git repo yet:
```
Click "Initialize Git" button

Or:
$ git init
```

### When Done:

You can:
- **Start new cycle**: Click "Move to Discuss"
- **Continue iterating**: Stay in Ship
- **Close workspace**: Go to workspace selector

**✅ Transition: Ship → Discuss (New Cycle)**

**What happens automatically**:
- ✅ New session started
- ✅ Snapshot created
- ✅ Git commit ("Start new cycle")

---

## 🎨 UI Overview

### Main Layout

```
┌─────────────────────────────────────────────────┐
│  Phase Rail:  [Discuss] [Plan] [Execute] ...   │
├──────────┬──────────────────────────────────────┤
│          │                                      │
│ Sidebar  │         Main Content Area           │
│          │                                      │
│ • Chat   │   (Dashboard, Artifacts, Chat,      │
│ • Plan   │    Verification, Ship, Settings)    │
│ • Verify │                                      │
│ • Ship   │                                      │
│ • Artifacts                                     │
│ • Sessions                                      │
│ • Snapshots                                     │
│ • Settings                                      │
│          │                                      │
└──────────┴──────────────────────────────────────┘
```

### Phase Rail (Top)

Menampilkan fase saat ini. **Bisa diklik** untuk navigasi:

```
[✓ Discuss] → [Plan] → [Execute] → [Verify] → [Ship]
  (hijau)      (ring)   (disabled)  (disabled) (disabled)
```

| State | Tampilan | Aksi |
|---|---|---|
| Fase selesai | Hijau | Klik → kembali ke fase itu |
| Fase berikutnya | Abu ring biru | Klik → maju ke fase itu |
| Fase belum tiba | Abu transparan | Disabled, tidak bisa diklik |

> **Tip**: Fase berikutnya juga bisa diakses via banner setelah End Session.

### Sidebar Panels

**Chat Panel**:
- AI conversation interface
- Message history per sesi
- Context aware (tahu fase saat ini + STATE.md sebelumnya)
- **New** — reload konteks dari STATE.md
- **End Session** — simpan ringkasan → muncul banner pindah fase

**Planning Panel**:
- Task breakdown
- Implementation plan
- Checklist interface

**Artifacts Panel**:
- List semua AI-generated content
- **Filter fase**: pill All | discuss | plan | execute | verify | ship | state | context
- Search by filename atau konten
- Version history per artifact
- Export options

**Verification Panel**:
- Mode selector (Fast/Standard/Strict)
- Run button
- Results display
- Error details

**Ship Panel**:
- Git status
- Stage/commit interface
- Commit history
- Push button

**Sessions Panel**:
- Timeline of all sessions
- Phase transitions
- Duration tracking
- Active session indicator

**Snapshots Panel**:
- List all snapshots
- Create manual snapshot
- Restore previous state
- Delete old snapshots

**Settings Panel**:
- AI provider configuration
- Model selection
- API key management
- Test connection

### Dashboard (Default View)

Shows overview when you open a workspace:
```
┌─────────────────────────────────────┐
│  Workspace: My Project              │
│  Current Phase: Execute             │
├─────────────────────────────────────┤
│  Phase Progress:                    │
│  [█████████░░░░░░░░░] 60%          │
├─────────────────────────────────────┤
│  Verification Status:               │
│  ✅ Lint    ✅ Typecheck            │
│  ⏳ Test    ⏳ Build                │
├─────────────────────────────────────┤
│  AI Provider:                       │
│  🟢 Gemini (gemini-2.0-flash)      │
├─────────────────────────────────────┤
│  Recent Artifacts: (3)              │
│  • TodoList.tsx                     │
│  • todo.types.ts                    │
│  • TodoList.test.tsx                │
└─────────────────────────────────────┘
```

---

## 🔄 Typical Workflow Example

### Project: Build a Todo App

**1. Discuss Phase** (15 min):
```
You: "I want to build a todo app"
AI: "Let's clarify requirements..."

Artifacts created:
- requirements.md
- tech-stack.md
```

**2. Plan Phase** (10 min):
```
You: "Create implementation plan"
AI: "Here's the breakdown..."

Artifacts created:
- PLAN.md (task list)
- file-structure.md
```

**3. Execute Phase** (45 min):
```
You: "Implement TodoList component"
AI: [generates code]
You: [copies to editor]

You: "Add TodoItem component"
AI: [generates code]
You: [copies to editor]

You: "Create types"
AI: [generates types]
You: [copies to editor]

Artifacts created:
- TodoList.tsx
- TodoItem.tsx
- todo.types.ts
- TodoList.test.tsx
```

**4. Verify Phase** (5 min):
```
Click "Run Verification" (Standard mode)
→ ✅ All checks passed

Or fix issues:
→ ❌ Test failed
→ Fix test
→ Re-run verification
→ ✅ All checks passed
```

**5. Ship Phase** (5 min):
```
Review git status
Stage all changes
Commit: "Add todo functionality"
Push to remote (optional)
```

**Total Time**: ~80 minutes for complete feature

---

## 💡 Pro Tips

### 1. Use Snapshots Before Big Changes
```
Before major refactoring:
1. Go to Snapshots panel
2. Click "Create Snapshot"
3. Name: "Before refactor"
4. Make changes
5. If issues: Restore snapshot
```

### 2. Review Session History
```
See your work timeline:
1. Open Sessions panel
2. See all phase transitions
3. Duration of each phase
4. When you worked on what
```

### 3. Search Artifacts
```
Find generated code quickly:
1. Open Artifacts panel
2. Use search box
3. Search by filename or content
4. Filter by phase
```

### 4. Use Fast Verification During Development
```
During active coding:
- Use "Fast" mode (lint + typecheck only)
- Get quick feedback
- Iterate rapidly

Before committing:
- Use "Standard" or "Strict"
- Full validation
```

### 5. Auto-Commit on Phase Transitions
```
App automatically commits when you:
- Move between phases
- Creates meaningful git history
- Message format: "Complete [phase] phase"
```

### 6. Multiple Workspaces
```
Create separate workspaces for:
- Different projects
- Experiments
- Client work
- Personal projects

Switch via workspace selector
```

### 7. Export Artifacts
```
Backup AI-generated content:
1. Artifacts panel
2. Select artifacts
3. Export as ZIP
4. Keep for reference
```

---

## 🐛 Troubleshooting

### Issue: "Failed to initialize"
**Solution**:
```
1. Check database permissions
2. Refresh browser (Cmd+R)
3. Clear app data:
   rm -rf ~/Library/"Application Support"/com.aiworkspaceos.app/
4. Restart app
```

### Issue: AI not responding
**Solution**:
```
1. Check Settings → AI Provider
2. Test connection
3. Gemini/Anthropic: pastikan API key valid (bukan subscription)
4. Anthropic 401: butuh API key dari console.anthropic.com + saldo kredit
5. Ollama: pastikan `ollama serve` berjalan, klik Refresh model
6. Coba model berbeda
```

### Issue: Verification fails
**Solution**:
```
1. Check Terminal panel for errors
2. Fix issues in code editor
3. Re-run verification
4. Use "Fast" mode to debug quickly
```

### Issue: Git commands fail
**Solution**:
```
1. Check if git initialized:
   Click "Initialize Git" in Ship panel
2. Check git config:
   git config --global user.name "Your Name"
   git config --global user.email "you@example.com"
3. See error details in Terminal
```

### Issue: Artifacts not appearing
**Solution**:
```
1. Cek filter fase di Artifacts panel — mungkin ter-filter
2. Klik pill "All" untuk lihat semua artifact
3. Check if AI actually generated content
4. Re-ask AI to generate
5. Check database:
   sqlite3 ~/Library/"Application Support"/com.aiworkspaceos.app/aiworkspace.db
   SELECT name, type FROM artifacts;
```

### Issue: Workspace gagal dibuat (duplicate path)
**Solution**:
```
Pesan: "Folder ... is already used by another workspace"
→ Pilih folder yang berbeda
→ Atau buka workspace yang sudah ada dari halaman utama
```

### Issue: Fase tidak bisa di-klik
**Solution**:
```
Hanya fase berikutnya (satu tingkat) yang bisa diklik.
Untuk skip lebih dari satu fase, maju bertahap satu per satu.
Fase yang sudah selesai (hijau) bisa diklik untuk kembali.
```

---

## 🔒 Data & Privacy

### Where is data stored?

**Database Location**:
```
~/Library/"Application Support"/com.aiworkspaceos.app/aiworkspace.db
```

**What's stored**:
- Workspaces metadata
- Artifacts (AI-generated content)
- Sessions (phase transitions)
- Snapshots (state backups)
- AI configuration (API keys)
- Conversation history

**Data Privacy**:
- ✅ All local (SQLite)
- ✅ No cloud sync (yet)
- ✅ API keys stored locally
- ✅ Conversations stay on device

**API Calls**:
- Gemini/Anthropic (cloud): menerima pesan, konteks, system prompt
- **Ollama (local)**: semua request ke `localhost` — tidak ada data keluar ke internet
- Provider tidak melihat: file lokal, konten database, workspace lain

---

## 🚀 Keyboard Shortcuts

### Global
- `Cmd + ,` - Open Settings
- `Cmd + K` - Focus search/command palette (future)
- `Cmd + R` - Refresh app

### Chat Panel
- `Enter` - Send message
- `Shift + Enter` - New line
- `Cmd + /` - Clear conversation

### Verification
- `Cmd + Shift + V` - Run verification

### Git/Ship
- `Cmd + Enter` - Commit (when in commit message box)

---

## 📊 Understanding Phase Persistence

### What is Phase Persistence?

Each workspace remembers its current phase, even after:
- App restart
- Browser refresh
- Computer reboot

### How it works:

```
1. You move to Execute phase
2. App saves: workspace.current_phase = "execute"
3. Close app
4. Reopen app
5. App loads: workspace.current_phase = "execute"
6. You resume where you left off ✅
```

### Database Schema:

```sql
workspaces table:
- id
- name
- path
- template
- current_phase  ← This field!
- created_at
- updated_at
```

---

## 🎯 Best Practices

### 1. Start with Clear Requirements (Discuss)
- Don't rush to code
- Clarify all features first
- Document assumptions
- Get AI to ask questions

### 2. Plan Before Executing
- Break down into small tasks
- Define file structure
- Plan component hierarchy
- Identify dependencies

### 3. Execute Incrementally
- One component at a time
- Test as you go
- Commit frequently
- Keep artifacts organized

### 4. Verify Thoroughly
- Use Standard mode minimum
- Fix all errors before shipping
- Write tests
- Check build output

### 5. Ship with Confidence
- Review git diff
- Write meaningful commit messages
- Tag releases
- Push to remote

### 6. Use Snapshots Strategically
- Before major changes
- After completing features
- Before refactoring
- After fixing bugs

### 7. Organize Artifacts
- Name clearly
- Delete outdated versions
- Export important ones
- Search regularly

---

## 📈 Measuring Progress

### Phase Completion Indicators

**Discuss → Plan**:
- ✅ Requirements documented
- ✅ Tech stack decided
- ✅ User stories defined

**Plan → Execute**:
- ✅ Task list created
- ✅ File structure planned
- ✅ Dependencies identified

**Execute → Verify**:
- ✅ All code written
- ✅ Tests written
- ✅ Documentation updated

**Verify → Ship**:
- ✅ All checks passed
- ✅ No failing tests
- ✅ Build successful

**Ship → Discuss (new cycle)**:
- ✅ Changes committed
- ✅ Code pushed
- ✅ Ready for next feature

---

## 🎓 Learning Resources

### Understanding the Workflow

**Why phase-based?**
- Prevents scattered AI conversations
- Clear progress tracking
- Audit trail
- Better code quality

**Why local-first?**
- Your data stays private
- Works offline
- Fast performance
- No vendor lock-in

**Why multi-provider?**
- Choose best AI for task
- Compare quality/speed
- Fallback options
- Cost optimization

---

## 🆘 Getting Help

### In-App Help
1. Settings panel → Help section
2. Tooltips on hover
3. Error messages with suggestions

### Documentation
- This guide (`.planning/USER_GUIDE.md`)
- API setup (`.planning/API_KEY_TEST.md`)
- Testing (`.planning/TESTING_GUIDE.md`)
- Technical (`.planning/COMPLETION_REPORT.md`)

### Community
- GitHub Issues: [Create issue]
- Discussions: [Ask question]

---

## ✅ Quick Start Checklist

**First Time Setup**:
- [ ] Launch app (`pnpm dev`)
- [ ] Configure AI provider (Settings)
- [ ] Test connection
- [ ] Create first workspace

**Every New Project**:
- [ ] Create workspace (choose template)
- [ ] Discuss requirements with AI
- [ ] Move to Plan phase
- [ ] Generate code in Execute
- [ ] Verify with tests
- [ ] Ship with git commit

**Daily Workflow**:
- [ ] Open workspace
- [ ] Resume current phase
- [ ] Work with AI
- [ ] Verify changes
- [ ] Commit work
- [ ] Take snapshots

---

## 🎉 You're Ready!

You now know how to:
- ✅ Set up AI providers
- ✅ Create workspaces
- ✅ Navigate all 5 phases
- ✅ Work with artifacts
- ✅ Run verification
- ✅ Ship with git
- ✅ Use snapshots
- ✅ Track sessions

**Start building with AI assistance! 🚀**

---

**Last Updated**: May 29, 2026
**Version**: 1.2
**App Version**: v0.2.0 (Tauri 2.0)

### Changelog

**v1.2 — May 29, 2026**
- Tambah provider Ollama (local LLM: Llama, Qwen, DeepSeek)
- Fix Anthropic 401 — klarifikasi subscription vs API key
- Phase rail sekarang bisa diklik (maju/mundur antar fase)
- End Session menampilkan banner "Lanjut ke fase berikutnya?"
- Artifact per-fase: `{fase}-summary.md` disimpan tiap End Session
- Filter artifact by fase (pill filter di Artifacts panel)
- Fix error workspace dengan path yang sama (pesan lebih jelas)
- Fix "Failed to initialize" muncul saat workspace creation gagal

**v1.0 — May 26, 2026**
- Initial release dengan Gemini + Anthropic provider
