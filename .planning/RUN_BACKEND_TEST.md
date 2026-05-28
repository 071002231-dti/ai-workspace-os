# 🧪 Backend Integration Test - Quick Start

## ✅ Test #2: Backend Integration Commands

**Status**: Ready to run
**Duration**: ~2 minutes
**Requires API Key**: ❌ No

---

## 🚀 How to Run (3 Simple Steps)

### Step 1: Open App in Browser
```
http://localhost:1420
```

### Step 2: Open Browser DevTools
- **Mac**: `Cmd + Option + I`
- **Windows/Linux**: `Ctrl + Shift + I`
- Or right-click → Inspect → Console tab

### Step 3: Copy & Paste Test Script

#### Option A: Copy from File (Recommended)
```bash
# In terminal:
cat .planning/BACKEND_TEST_SCRIPT.js | pbcopy

# Then paste in browser console and press Enter
```

#### Option B: Manual Copy
1. Open file: `.planning/BACKEND_TEST_SCRIPT.js`
2. Select all (Cmd+A)
3. Copy (Cmd+C)
4. Paste in browser console (Cmd+V)
5. Press Enter

### Step 4: Run Tests
In the console, type:
```javascript
await runAllTests()
```

---

## 📊 Expected Output

You should see output like:
```
🚀 Starting Backend Integration Tests...

📋 Test 1: get_available_providers
✅ get_available_providers - Returns array
✅ get_available_providers - Has 2 providers
✅ get_available_providers - Has Gemini
✅ get_available_providers - Gemini has correct name
✅ get_available_providers - Gemini has display name
✅ get_available_providers - Gemini has models
✅ get_available_providers - Has Anthropic
...

============================================================
🧪 TEST SUMMARY
============================================================
Total Tests: 35
✅ Passed: 35
❌ Failed: 0
Success Rate: 100.0%
============================================================

🎉 All tests passed! Backend is working correctly.
```

---

## 🎯 What This Tests

### Test 1: get_available_providers
- ✅ Returns array of providers
- ✅ Has 2 providers (Gemini + Anthropic)
- ✅ Each provider has correct structure
- ✅ Each provider has models list

### Test 2: get_provider_models
- ✅ Gemini models list (4 models expected)
- ✅ Anthropic models list (2 models expected)
- ✅ Invalid provider returns error

### Test 3: detect_provider_from_key
- ✅ Detects Anthropic keys (sk-ant-*)
- ✅ Detects Gemini keys (AIza*)
- ✅ Returns null for invalid keys
- ✅ Works with short prefixes

### Test 4: validate_api_key
- ✅ Returns boolean
- ✅ Validates Gemini key format
- ✅ Validates Anthropic key format
- ✅ Rejects short/invalid keys

### Test 5: save_ai_config & get_ai_config
- ✅ Saves Gemini config to database
- ✅ Saves Anthropic config to database
- ✅ Retrieves most recent config
- ✅ Returns correct structure

### Test 6: invoke_ai
- ✅ Command exists
- ✅ Returns proper error without API key
- ✅ Error message is informative

---

## ✅ Success Criteria

**All tests pass** = Backend implementation is correct!

Expected: **35/35 tests passed**

---

## 🐛 If Tests Fail

### Check Console for Errors
Look for red error messages before the test output.

### Common Issues

**Issue**: "window.__TAURI__ is not defined"
**Fix**: Make sure you're in the Tauri app browser window, not a regular browser tab

**Issue**: "invoke is not a function"
**Fix**: App might not be fully loaded. Refresh and wait for app to load completely

**Issue**: Some tests fail with "command not found"
**Fix**: Backend might not have compiled correctly. Check terminal for build errors

### Debug Individual Commands

You can test commands individually:
```javascript
// Test one command
await window.__TAURI__.invoke('get_available_providers')

// Test with parameters
await window.__TAURI__.invoke('get_provider_models', {
  provider: 'gemini'
})
```

---

## 📝 Report Results

After running tests, report:
- ✅ Total tests passed: ___/35
- ❌ Failed tests (if any):
  - Test name: ___________
  - Error message: ___________

---

## 🚀 Quick Copy-Paste

**For fastest testing**, run this in terminal:

```bash
# Copy test script to clipboard
cat .planning/BACKEND_TEST_SCRIPT.js | pbcopy

# Then in browser console:
# 1. Paste (Cmd+V)
# 2. Press Enter
# 3. Type: await runAllTests()
```

---

## ✨ Next Steps After This Test

If all tests pass:
- ✅ Mark Task #2 complete
- ⏭️ Move to Task #3: Test Gemini Provider Full Workflow
- ⏭️ Or Task #4: Test Anthropic Provider Full Workflow

---

**Ready?** Open http://localhost:1420 and follow the steps above! 🚀
