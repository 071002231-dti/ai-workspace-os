# Multi-Provider AI Testing Guide

## Prerequisites

- Tauri development server running (`pnpm dev` in `apps/desktop`)
- API keys ready:
  - **Gemini**: Get from https://aistudio.google.com (starts with `AIza`)
  - **Anthropic**: Get from https://console.anthropic.com (starts with `sk-ant-`)

## Test Execution Checklist

### ✅ Task #1: UI/UX Multi-Provider Interface

**Objective**: Verify the Settings panel correctly displays and handles multi-provider functionality.

#### Test Steps:

1. **Open Settings Panel**
   - [ ] Launch the application
   - [ ] Navigate to Settings (sidebar or dashboard)
   - [ ] Verify Settings panel loads without errors

2. **Provider Dropdown**
   - [ ] Verify dropdown shows "Google Gemini" option
   - [ ] Verify dropdown shows "Anthropic Claude" option
   - [ ] Switch between providers
   - [ ] Verify model dropdown updates when provider changes

3. **Model Loading**
   - [ ] Select "Google Gemini"
   - [ ] Verify models list shows:
     - gemini-2.0-flash
     - gemini-2.0-flash-lite
     - gemini-2.5-pro
     - gemini-2.5-flash
   - [ ] Select "Anthropic Claude"
   - [ ] Verify models list shows:
     - claude-sonnet-4-5-20250929
     - claude-opus-4-5-20251101

4. **API Key Auto-Detection**
   - [ ] Select "Google Gemini"
   - [ ] Paste an Anthropic key (e.g., `sk-ant-test123`)
   - [ ] Verify blue suggestion banner appears
   - [ ] Verify banner shows "This looks like a Anthropic Claude API key"
   - [ ] Click "Switch to Anthropic Claude" button
   - [ ] Verify provider switches to Anthropic
   - [ ] Verify suggestion banner disappears

   - [ ] Now paste a Gemini key (e.g., `AIzaSyTest123`)
   - [ ] Verify suggestion banner appears for Gemini
   - [ ] Click switch button
   - [ ] Verify provider switches back to Gemini

5. **Show/Hide API Key**
   - [ ] Enter any API key
   - [ ] Verify key is masked by default (shows dots/asterisks)
   - [ ] Click eye icon
   - [ ] Verify key is now visible
   - [ ] Click eye-off icon
   - [ ] Verify key is masked again

6. **Save Button State**
   - [ ] Clear API key and model
   - [ ] Verify "Save" button is disabled
   - [ ] Enter API key
   - [ ] Verify "Save" button is still disabled (no model)
   - [ ] Select model
   - [ ] Verify "Save" button is now enabled

---

### ✅ Task #2: Backend Integration Commands

**Objective**: Verify all new Tauri commands work correctly.

#### Test Steps:

1. **get_available_providers**
   - [ ] Open browser DevTools (Cmd+Option+I)
   - [ ] Go to Console tab
   - [ ] Run: `await window.__TAURI__.invoke('get_available_providers')`
   - [ ] Verify response contains:
     ```json
     [
       { name: "gemini", displayName: "Google Gemini", models: [...] },
       { name: "anthropic", displayName: "Anthropic Claude", models: [...] }
     ]
     ```

2. **get_provider_models**
   - [ ] Run: `await window.__TAURI__.invoke('get_provider_models', { provider: 'gemini' })`
   - [ ] Verify returns array of Gemini models
   - [ ] Run: `await window.__TAURI__.invoke('get_provider_models', { provider: 'anthropic' })`
   - [ ] Verify returns array of Claude models

3. **detect_provider_from_key**
   - [ ] Run: `await window.__TAURI__.invoke('detect_provider_from_key', { apiKey: 'sk-ant-test' })`
   - [ ] Verify returns: `"anthropic"`
   - [ ] Run: `await window.__TAURI__.invoke('detect_provider_from_key', { apiKey: 'AIzaTest' })`
   - [ ] Verify returns: `"gemini"`
   - [ ] Run: `await window.__TAURI__.invoke('detect_provider_from_key', { apiKey: 'invalid' })`
   - [ ] Verify returns: `null`

4. **validate_api_key**
   - [ ] Run: `await window.__TAURI__.invoke('validate_api_key', { provider: 'gemini', apiKey: 'short' })`
   - [ ] Verify returns: `false`
   - [ ] Run: `await window.__TAURI__.invoke('validate_api_key', { provider: 'gemini', apiKey: 'AIzaSyTest1234567890' })`
   - [ ] Verify returns: `true` (format validation only)

5. **save_ai_config**
   - [ ] Run: `await window.__TAURI__.invoke('save_ai_config', { provider: 'gemini', apiKey: 'AIzaTestKey', model: 'gemini-2.0-flash' })`
   - [ ] Verify returns config object with correct values

6. **get_ai_config**
   - [ ] Run: `await window.__TAURI__.invoke('get_ai_config', { provider: null })`
   - [ ] Verify returns most recent config (from previous step)
   - [ ] Run: `await window.__TAURI__.invoke('get_ai_config', { provider: 'gemini' })`
   - [ ] Verify returns Gemini-specific config

---

### ✅ Task #3: Gemini Provider Full Workflow

**Objective**: Test complete Gemini configuration and usage flow.

#### Prerequisites:
- Valid Gemini API key from https://aistudio.google.com

#### Test Steps:

1. **Initial Configuration**
   - [ ] Open Settings panel
   - [ ] Select "Google Gemini" from provider dropdown
   - [ ] Select "gemini-2.0-flash" model
   - [ ] Paste your Gemini API key
   - [ ] Click "Save" button
   - [ ] Verify "Saved!" confirmation appears
   - [ ] Verify no error messages appear

2. **Test Connection**
   - [ ] Click "Test connection" button
   - [ ] Verify button shows "Testing..." with spinner
   - [ ] Wait for response
   - [ ] Verify green success box appears with AI response
   - [ ] Verify response says hello in one sentence

3. **Check Terminal Logs**
   - [ ] Navigate to Terminal/Dashboard panel
   - [ ] Verify log entry shows: `→ Say hello in one sentence.`
   - [ ] Verify log entry shows: `← [AI response]`
   - [ ] Verify model name shows "gemini-2.0-flash"

4. **Configuration Persistence**
   - [ ] Close the application completely (Cmd+Q)
   - [ ] Restart the application
   - [ ] Open Settings panel
   - [ ] Verify provider is still "Google Gemini"
   - [ ] Verify model is still "gemini-2.0-flash"
   - [ ] Verify API key is still saved (masked)

5. **Database Verification**
   - [ ] Open Terminal
   - [ ] Run: `sqlite3 ~/Library/"Application Support"/com.aiworkspaceos.app/aiworkspace.db`
   - [ ] Run: `SELECT provider, model FROM ai_config;`
   - [ ] Verify shows: `gemini|gemini-2.0-flash`
   - [ ] Exit: `.quit`

---

### ✅ Task #4: Anthropic Provider Full Workflow

**Objective**: Test complete Anthropic Claude configuration and usage flow.

#### Prerequisites:
- Valid Anthropic API key from https://console.anthropic.com

#### Test Steps:

1. **Initial Configuration**
   - [ ] Open Settings panel
   - [ ] Select "Anthropic Claude" from provider dropdown
   - [ ] Verify model dropdown updates to show Claude models
   - [ ] Select "claude-sonnet-4-5-20250929" model
   - [ ] Paste your Anthropic API key (starts with `sk-ant-`)
   - [ ] Click "Save" button
   - [ ] Verify "Saved!" confirmation appears
   - [ ] Verify no error messages appear

2. **Test Connection**
   - [ ] Click "Test connection" button
   - [ ] Verify button shows "Testing..." with spinner
   - [ ] Wait for response (may take 2-3 seconds)
   - [ ] Verify green success box appears with Claude's response
   - [ ] Verify response says hello in one sentence
   - [ ] Note: Claude's response style differs from Gemini

3. **Check Terminal Logs**
   - [ ] Navigate to Terminal/Dashboard panel
   - [ ] Verify log entry shows: `→ Say hello in one sentence.`
   - [ ] Verify log entry shows: `← [Claude's response]`
   - [ ] Verify model name shows "claude-sonnet-4-5-20250929"

4. **Verify Anthropic API Call**
   - [ ] Open browser DevTools Network tab
   - [ ] Click "Test connection" again
   - [ ] Look for request to `https://api.anthropic.com/v1/messages`
   - [ ] Verify request headers include:
     - `x-api-key: sk-ant-...`
     - `anthropic-version: 2023-06-01`
   - [ ] Verify request body includes:
     - `model: "claude-sonnet-4-5-20250929"`
     - `messages: [...]`

5. **Configuration Persistence**
   - [ ] Close the application
   - [ ] Restart the application
   - [ ] Open Settings panel
   - [ ] Verify provider is still "Anthropic Claude"
   - [ ] Verify model is still "claude-sonnet-4-5-20250929"
   - [ ] Verify API key is still saved (masked)

6. **Database Verification**
   - [ ] Open Terminal
   - [ ] Run: `sqlite3 ~/Library/"Application Support"/com.aiworkspaceos.app/aiworkspace.db`
   - [ ] Run: `SELECT provider, model FROM ai_config;`
   - [ ] Verify shows: `anthropic|claude-sonnet-4-5-20250929`
   - [ ] Exit: `.quit`

---

### ✅ Task #5: Edge Cases and Error Handling

**Objective**: Verify the application handles errors and edge cases gracefully.

#### Test Steps:

1. **Invalid API Key - Gemini**
   - [ ] Open Settings
   - [ ] Select "Google Gemini"
   - [ ] Enter fake key: `AIzaINVALID123`
   - [ ] Select a model
   - [ ] Click "Test connection"
   - [ ] Verify error appears (not a crash)
   - [ ] Verify error message is user-friendly
   - [ ] Verify application remains responsive

2. **Invalid API Key - Anthropic**
   - [ ] Select "Anthropic Claude"
   - [ ] Enter fake key: `sk-ant-invalid-key-12345`
   - [ ] Select a model
   - [ ] Click "Test connection"
   - [ ] Verify error appears
   - [ ] Verify error message mentions authentication/invalid key
   - [ ] Verify application remains responsive

3. **Empty/Short API Key**
   - [ ] Clear API key field
   - [ ] Try to save
   - [ ] Verify "Save" button is disabled
   - [ ] Enter very short key: `123`
   - [ ] Click "Test connection"
   - [ ] Verify validation error appears

4. **Provider Switching with Unsaved Changes**
   - [ ] Configure Gemini with valid key and model
   - [ ] Click "Save"
   - [ ] Switch to Anthropic (without entering key)
   - [ ] Switch back to Gemini
   - [ ] Verify Gemini config is still loaded
   - [ ] Verify API key and model are preserved

5. **Network Error Simulation**
   - [ ] Turn off Wi-Fi or disconnect internet
   - [ ] Click "Test connection"
   - [ ] Verify error message shows network-related error
   - [ ] Verify message is user-friendly (not raw error)
   - [ ] Reconnect internet
   - [ ] Click "Test connection" again
   - [ ] Verify connection now works

6. **Rapid Provider Switching**
   - [ ] Quickly switch between Gemini and Anthropic 5 times
   - [ ] Verify model dropdown updates correctly each time
   - [ ] Verify no errors appear
   - [ ] Verify no UI glitches or frozen state

7. **Empty Database (Fresh Install Simulation)**
   - [ ] Close application
   - [ ] Delete database:
     ```bash
     rm ~/Library/"Application Support"/com.aiworkspaceos.app/aiworkspace.db
     ```
   - [ ] Restart application
   - [ ] Open Settings
   - [ ] Verify panel loads without errors
   - [ ] Verify provider defaults to "Google Gemini"
   - [ ] Verify model dropdown is empty or shows default
   - [ ] Configure a provider and verify it works

8. **Multiple Rapid Test Connections**
   - [ ] Configure valid Gemini key
   - [ ] Click "Test connection" 3 times rapidly
   - [ ] Verify all requests complete
   - [ ] Verify no race conditions or crashes
   - [ ] Verify terminal shows all 3 request/response pairs

---

## Test Results Template

### Summary
- **Date**: YYYY-MM-DD
- **Tester**: [Your Name]
- **Build**: [Commit hash or date]
- **Overall Status**: ✅ PASS / ⚠️ PARTIAL / ❌ FAIL

### Task Results

| Task | Status | Notes |
|------|--------|-------|
| #1: UI/UX Interface | ✅/❌ | |
| #2: Backend Commands | ✅/❌ | |
| #3: Gemini Workflow | ✅/❌ | |
| #4: Anthropic Workflow | ✅/❌ | |
| #5: Edge Cases | ✅/❌ | |

### Issues Found

1. **[Issue Title]**
   - **Severity**: Critical / High / Medium / Low
   - **Steps to Reproduce**: ...
   - **Expected**: ...
   - **Actual**: ...
   - **Screenshots**: [if applicable]

### Recommendations

- [ ] Issue #X should be fixed before release
- [ ] Feature Y needs improvement
- [ ] Documentation should clarify Z

---

## Quick Command Reference

### Browser Console Testing

```javascript
// Get available providers
await window.__TAURI__.invoke('get_available_providers')

// Get models for a provider
await window.__TAURI__.invoke('get_provider_models', { provider: 'gemini' })

// Detect provider from API key
await window.__TAURI__.invoke('detect_provider_from_key', { apiKey: 'sk-ant-test' })

// Validate API key format
await window.__TAURI__.invoke('validate_api_key', { provider: 'anthropic', apiKey: 'sk-ant-api03-xyz' })

// Save config
await window.__TAURI__.invoke('save_ai_config', {
  provider: 'anthropic',
  apiKey: 'sk-ant-...',
  model: 'claude-sonnet-4-5-20250929'
})

// Get current config
await window.__TAURI__.invoke('get_ai_config', { provider: null })

// Send test message
await window.__TAURI__.invoke('invoke_ai', {
  messages: [{ role: 'user', content: 'Hello' }],
  systemPrompt: null,
  workspaceId: null,
  phase: null
})
```

### Database Inspection

```bash
# Open database
sqlite3 ~/Library/"Application Support"/com.aiworkspaceos.app/aiworkspace.db

# Check AI config
SELECT * FROM ai_config;

# Check conversations
SELECT id, phase, created_at FROM ai_conversations ORDER BY created_at DESC LIMIT 5;

# Exit
.quit
```

### Application Logs

```bash
# Tauri development logs
tail -f apps/desktop/src-tauri/target/debug/ai-workspace-os.log

# Vite frontend logs
# Check terminal where `pnpm dev` is running
```

---

## Success Criteria

The multi-provider AI implementation is considered successful if:

- ✅ All 5 test tasks pass without critical issues
- ✅ Both Gemini and Anthropic providers work end-to-end
- ✅ API key detection and suggestion works correctly
- ✅ Configuration persists across application restarts
- ✅ Error messages are user-friendly and informative
- ✅ No crashes or UI freezes during normal usage
- ✅ UI responds smoothly to user interactions
- ✅ Terminal logs show correct provider and model information
- ✅ Database stores configurations correctly

---

## Known Limitations (Expected Behavior)

These are known limitations that are acceptable for this version:

1. **API Key Storage**: Keys stored in SQLite database (not macOS Keychain)
   - Future enhancement: Use secure keychain storage

2. **No Streaming**: Responses load all at once (not streamed)
   - Future enhancement: Implement streaming for real-time updates

3. **No Token Counting**: Usage/cost not displayed
   - Future enhancement: Show token usage and estimated cost

4. **No Rate Limit Handling**: Rate limits show raw error
   - Future enhancement: Add retry logic with exponential backoff

5. **Single Config**: Only one provider config active at a time
   - Future enhancement: Allow multiple configs and quick switching

---

## Appendix: Provider Specifications

### Gemini API
- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`
- **Auth**: API key in query parameter: `?key=AIza...`
- **Models**:
  - `gemini-2.0-flash` - Fast and efficient
  - `gemini-2.0-flash-lite` - Lightest, fastest
  - `gemini-2.5-pro` - Most capable
  - `gemini-2.5-flash` - Balanced

### Anthropic API
- **Endpoint**: `https://api.anthropic.com/v1/messages`
- **Auth**: Header `x-api-key: sk-ant-...`
- **Version**: Header `anthropic-version: 2023-06-01`
- **Models**:
  - `claude-sonnet-4-5-20250929` - Balanced performance
  - `claude-opus-4-5-20251101` - Most capable

### API Key Patterns
- **Gemini**: Starts with `AIza`, ~40 chars
- **Anthropic**: Starts with `sk-ant-`, ~100+ chars
- **Detection Logic**: Pattern matching on key prefix
