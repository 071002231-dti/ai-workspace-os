# Live API Key Testing Guide

## 🎯 Objective
Test multi-provider AI support with real API keys from both Gemini and Anthropic.

---

## 📋 Pre-Test Checklist

- ✅ App running on http://localhost:1420
- ⏳ Gemini API Key (optional - from https://aistudio.google.com)
- ⏳ Anthropic API Key (optional - from https://console.anthropic.com)

**Note**: You can test with either provider. Testing both is recommended but not required.

---

## 🧪 Test 1: Gemini Provider (Google AI)

### Step 1.1: Get Gemini API Key

1. Open https://aistudio.google.com
2. Click "Get API Key" or "Create API Key"
3. Copy the key (starts with `AIza`)

### Step 1.2: Configure Gemini in App

1. **Open app**: http://localhost:1420
2. **Navigate to Settings**:
   - Click "Settings" in sidebar OR
   - If workspace selector shown, click "Create Workspace" first
3. **Select Provider**:
   - Provider dropdown → Select "Google Gemini"
4. **Enter API Key**:
   - Paste your Gemini API key
   - Should start with `AIza`
5. **Select Model**:
   - Choose "gemini-2.0-flash" (recommended) or any other model
6. **Save Configuration**:
   - Click "Save" button
   - Wait for "Saved!" confirmation

### Step 1.3: Test Connection

1. Click **"Test connection"** button
2. **Expected behavior**:
   - Button shows "Testing..." with spinner
   - After 2-5 seconds, green success box appears
   - Message shows: AI's hello response in one sentence
3. **Check Terminal/Dashboard**:
   - Should show log entry: `→ Say hello in one sentence.`
   - Should show response: `← [AI response]`
   - Model should show: `gemini-2.0-flash` (or selected model)

### Step 1.4: Verify Persistence

1. **Close and reopen app** (or refresh browser)
2. **Open Settings**
3. **Verify**:
   - Provider still shows "Google Gemini"
   - Model still shows selected model
   - API key still saved (shown as masked)

### ✅ Gemini Test Results

| Check | Pass/Fail | Notes |
|-------|-----------|-------|
| API key saved | ⬜ | |
| Model selected | ⬜ | |
| Test connection successful | ⬜ | |
| Response received | ⬜ | |
| Terminal logs show request/response | ⬜ | |
| Config persists after restart | ⬜ | |

---

## 🧪 Test 2: Anthropic Provider (Claude)

### Step 2.1: Get Anthropic API Key

1. Open https://console.anthropic.com
2. Go to "API Keys" section
3. Click "Create Key"
4. Copy the key (starts with `sk-ant-`)

### Step 2.2: Configure Anthropic in App

1. **Open Settings** (if not already open)
2. **Switch Provider**:
   - Provider dropdown → Select "Anthropic Claude"
   - Verify model dropdown updates to show Claude models
3. **Paste API Key**:
   - Paste your Anthropic key (starts with `sk-ant-`)
   - **Expected**: Blue suggestion banner appears
   - **Message**: "This looks like a Anthropic Claude API key"
   - If banner shows, you can click "Switch to Anthropic Claude" (already selected)
4. **Select Model**:
   - Choose "claude-sonnet-4-5-20250929" (recommended)
   - Or "claude-opus-4-5-20251101" (most capable, slower)
5. **Save Configuration**:
   - Click "Save" button
   - Wait for "Saved!" confirmation

### Step 2.3: Test Connection

1. Click **"Test connection"** button
2. **Expected behavior**:
   - Button shows "Testing..." with spinner
   - After 2-5 seconds, green success box appears
   - Message shows: Claude's hello response
   - **Note**: Claude's style differs from Gemini
3. **Check Terminal/Dashboard**:
   - Should show log: `→ Say hello in one sentence.`
   - Should show response: `← [Claude's response]`
   - Model should show: `claude-sonnet-4-5-20250929`

### Step 2.4: Verify Network Request (Optional)

1. **Open Browser DevTools**: Cmd+Option+I
2. **Go to Network tab**
3. **Click "Test connection"** again
4. **Look for request to**:
   - URL: `https://api.anthropic.com/v1/messages`
5. **Verify headers**:
   - `x-api-key: sk-ant-...`
   - `anthropic-version: 2023-06-01`
6. **Verify request body**:
   ```json
   {
     "model": "claude-sonnet-4-5-20250929",
     "messages": [...]
   }
   ```

### Step 2.5: Verify Persistence

1. **Close and reopen app**
2. **Open Settings**
3. **Verify**:
   - Provider shows "Anthropic Claude"
   - Model shows selected Claude model
   - API key still saved (masked)

### ✅ Anthropic Test Results

| Check | Pass/Fail | Notes |
|-------|-----------|-------|
| API key auto-detection worked | ⬜ | |
| Model selected | ⬜ | |
| Test connection successful | ⬜ | |
| Response received from Claude | ⬜ | |
| Terminal logs show request/response | ⬜ | |
| Config persists after restart | ⬜ | |
| Network request to anthropic.com visible | ⬜ | |

---

## 🧪 Test 3: Provider Switching

### Step 3.1: Test Quick Switch

1. **Currently on**: Anthropic Claude (from Test 2)
2. **Switch to**: Google Gemini
3. **Verify**:
   - Model dropdown updates immediately
   - Shows Gemini models
4. **Click "Test connection"**
5. **Verify**:
   - Uses Gemini API
   - Terminal shows Gemini model name

### Step 3.2: Test Auto-Detection

1. **Clear API key field**
2. **Paste Gemini key** (starts with `AIza`)
3. **Expected**:
   - If provider is Anthropic, suggestion banner appears
   - Banner says "Switch to Google Gemini"
4. **Clear again**
5. **Paste Anthropic key** (starts with `sk-ant-`)
6. **Expected**:
   - If provider is Gemini, suggestion banner appears
   - Banner says "Switch to Anthropic Claude"

### ✅ Provider Switching Results

| Check | Pass/Fail | Notes |
|-------|-----------|-------|
| Switch from Anthropic to Gemini works | ⬜ | |
| Model list updates correctly | ⬜ | |
| Auto-detection suggests Gemini | ⬜ | |
| Auto-detection suggests Anthropic | ⬜ | |
| Switch button works | ⬜ | |

---

## 🧪 Test 4: Database Verification

### Check Stored Configuration

```bash
# Open SQLite database
sqlite3 ~/Library/"Application Support"/com.aiworkspaceos.app/aiworkspace.db

# Check stored configs
SELECT provider, model, created_at FROM ai_config;

# Should show your configured provider
# Example output: anthropic|claude-sonnet-4-5-20250929|2026-05-26T...

# Exit
.quit
```

### ✅ Database Test Results

| Check | Pass/Fail | Notes |
|-------|-----------|-------|
| Config stored in database | ⬜ | |
| Provider name correct | ⬜ | |
| Model name correct | ⬜ | |
| API key stored (encrypted/masked) | ⬜ | |

---

## 🧪 Test 5: Error Handling

### Test 5.1: Invalid API Key

1. **Enter invalid Gemini key**: `AIzaINVALID123456`
2. **Click "Test connection"**
3. **Expected**:
   - Error message appears (red box)
   - Message should be user-friendly
   - No crash or freeze
   - Can try again

### Test 5.2: Network Error Simulation

1. **Turn off Wi-Fi** or disconnect internet
2. **Click "Test connection"**
3. **Expected**:
   - Error appears after timeout
   - Error message mentions network/connection
   - App remains responsive
4. **Reconnect internet**
5. **Click "Test connection"** again
6. **Expected**:
   - Works normally now

### ✅ Error Handling Results

| Check | Pass/Fail | Notes |
|-------|-----------|-------|
| Invalid key shows error | ⬜ | |
| Error message user-friendly | ⬜ | |
| Network error handled gracefully | ⬜ | |
| App doesn't crash | ⬜ | |
| Can recover after error | ⬜ | |

---

## 🎯 Overall Test Summary

### Gemini Provider
- [ ] Configuration: ⬜ Pass / ⬜ Fail
- [ ] Test Connection: ⬜ Pass / ⬜ Fail
- [ ] Persistence: ⬜ Pass / ⬜ Fail

### Anthropic Provider
- [ ] Configuration: ⬜ Pass / ⬜ Fail
- [ ] Test Connection: ⬜ Pass / ⬜ Fail
- [ ] Persistence: ⬜ Pass / ⬜ Fail

### Advanced Features
- [ ] Provider Switching: ⬜ Pass / ⬜ Fail
- [ ] Auto-Detection: ⬜ Pass / ⬜ Fail
- [ ] Database Storage: ⬜ Pass / ⬜ Fail
- [ ] Error Handling: ⬜ Pass / ⬜ Fail

### Final Verdict
- [ ] ✅ All tests passed - Ready for production
- [ ] ⚠️ Some tests failed - Needs fixes
- [ ] ❌ Major issues - Requires debugging

---

## 🐛 Troubleshooting

### Issue: API Key Not Saving

**Symptoms**: Click "Save" but config not persisted

**Debug Steps**:
```bash
# Check if command is registered
# In browser console:
await window.__TAURI__.invoke('save_ai_config', {
  provider: 'gemini',
  apiKey: 'test',
  model: 'gemini-2.0-flash'
})
```

### Issue: Test Connection Fails with Valid Key

**Possible Causes**:
1. **API key revoked** - Create new key
2. **API endpoint down** - Check provider status
3. **Firewall blocking** - Check network settings
4. **Rate limit** - Wait and retry

**Debug**:
```bash
# Check network request in DevTools
# Network tab → Look for failed requests
# Check response for error details
```

### Issue: Provider Not Switching

**Debug**:
```javascript
// Browser console - check current config
await window.__TAURI__.invoke('get_ai_config')

// Should return config object with correct provider
```

### Issue: Models Not Loading

**Debug**:
```javascript
// Browser console
await window.__TAURI__.invoke('get_provider_models', {
  provider: 'gemini'
})
// Should return array of models

await window.__TAURI__.invoke('get_provider_models', {
  provider: 'anthropic'
})
// Should return array of Claude models
```

---

## 📝 Test Notes Template

### Test Date: ___________
### Tester: ___________

**Gemini API Key Used**: (last 4 chars) ____
**Anthropic API Key Used**: (last 4 chars) ____

**Issues Found**:
1.
2.
3.

**Notes**:


**Screenshots** (if any issues):


---

## ✅ Success Criteria

The multi-provider implementation is successful if:

1. ✅ **Both providers work** - Gemini and Anthropic both send/receive messages
2. ✅ **Auto-detection works** - API key pattern correctly identifies provider
3. ✅ **Persistence works** - Config saved across app restarts
4. ✅ **Switching works** - Can change providers without issues
5. ✅ **Error handling** - Invalid keys and network errors handled gracefully
6. ✅ **UI responsive** - No freezes or crashes during operations
7. ✅ **Terminal logs** - Shows provider and model information correctly

---

## 🚀 Ready to Start?

**Current Status**: ✅ App running on http://localhost:1420

**Quick Start**:
1. Open http://localhost:1420
2. Navigate to Settings
3. Choose your provider (Gemini or Anthropic)
4. Paste your API key
5. Click "Test connection"

**Good luck with testing! 🎉**
