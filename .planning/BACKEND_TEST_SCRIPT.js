/**
 * AI Workspace OS - Backend Integration Test Suite
 *
 * Copy and paste this entire file into the browser console
 * when the app is open at http://localhost:1420
 *
 * Usage:
 * 1. Open app in browser
 * 2. Open DevTools (Cmd+Option+I)
 * 3. Go to Console tab
 * 4. Copy-paste this entire script
 * 5. Run: await runAllTests()
 */

// Test utilities
const TEST_RESULTS = [];

function logTest(testName, passed, message = '') {
  const emoji = passed ? '✅' : '❌';
  const result = { testName, passed, message };
  TEST_RESULTS.push(result);
  console.log(`${emoji} ${testName}${message ? ': ' + message : ''}`);
  return passed;
}

function printSummary() {
  const total = TEST_RESULTS.length;
  const passed = TEST_RESULTS.filter(r => r.passed).length;
  const failed = total - passed;

  console.log('\n' + '='.repeat(60));
  console.log('🧪 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total Tests: ${total}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`Success Rate: ${((passed / total) * 100).toFixed(1)}%`);
  console.log('='.repeat(60) + '\n');

  if (failed > 0) {
    console.log('Failed Tests:');
    TEST_RESULTS.filter(r => !r.passed).forEach(r => {
      console.log(`  ❌ ${r.testName}: ${r.message}`);
    });
  }

  return { total, passed, failed };
}

// Test Suite
async function runAllTests() {
  console.clear();
  console.log('🚀 Starting Backend Integration Tests...\n');

  TEST_RESULTS.length = 0; // Clear previous results

  await testGetAvailableProviders();
  await testGetProviderModels();
  await testDetectProviderFromKey();
  await testValidateApiKey();
  await testSaveAndGetConfig();
  await testInvokeAi();

  const summary = printSummary();

  if (summary.failed === 0) {
    console.log('🎉 All tests passed! Backend is working correctly.');
  } else {
    console.log('⚠️ Some tests failed. Check the errors above.');
  }

  return summary;
}

// Test 1: Get Available Providers
async function testGetAvailableProviders() {
  console.log('\n📋 Test 1: get_available_providers');

  try {
    const providers = await window.__TAURI__.invoke('get_available_providers');

    // Check if array
    if (!Array.isArray(providers)) {
      logTest('get_available_providers - Returns array', false, 'Not an array');
      return;
    }
    logTest('get_available_providers - Returns array', true);

    // Check length
    if (providers.length !== 2) {
      logTest('get_available_providers - Has 2 providers', false, `Found ${providers.length}`);
    } else {
      logTest('get_available_providers - Has 2 providers', true);
    }

    // Check for Gemini
    const gemini = providers.find(p => p.name === 'gemini');
    if (!gemini) {
      logTest('get_available_providers - Has Gemini', false, 'Gemini not found');
    } else {
      logTest('get_available_providers - Has Gemini', true);

      // Check Gemini structure
      const hasName = gemini.name === 'gemini';
      const hasDisplay = gemini.displayName === 'Google Gemini';
      const hasModels = Array.isArray(gemini.models) && gemini.models.length > 0;

      logTest('get_available_providers - Gemini has correct name', hasName);
      logTest('get_available_providers - Gemini has display name', hasDisplay);
      logTest('get_available_providers - Gemini has models', hasModels);
    }

    // Check for Anthropic
    const anthropic = providers.find(p => p.name === 'anthropic');
    if (!anthropic) {
      logTest('get_available_providers - Has Anthropic', false, 'Anthropic not found');
    } else {
      logTest('get_available_providers - Has Anthropic', true);

      // Check Anthropic structure
      const hasName = anthropic.name === 'anthropic';
      const hasDisplay = anthropic.displayName === 'Anthropic Claude';
      const hasModels = Array.isArray(anthropic.models) && anthropic.models.length > 0;

      logTest('get_available_providers - Anthropic has correct name', hasName);
      logTest('get_available_providers - Anthropic has display name', hasDisplay);
      logTest('get_available_providers - Anthropic has models', hasModels);
    }

    console.log('Providers:', providers);

  } catch (error) {
    logTest('get_available_providers - Executes without error', false, error.message);
  }
}

// Test 2: Get Provider Models
async function testGetProviderModels() {
  console.log('\n📋 Test 2: get_provider_models');

  // Test Gemini models
  try {
    const geminiModels = await window.__TAURI__.invoke('get_provider_models', {
      provider: 'gemini'
    });

    if (!Array.isArray(geminiModels)) {
      logTest('get_provider_models - Gemini returns array', false, 'Not an array');
    } else {
      logTest('get_provider_models - Gemini returns array', true);

      if (geminiModels.length === 0) {
        logTest('get_provider_models - Gemini has models', false, 'Empty array');
      } else {
        logTest('get_provider_models - Gemini has models', true, `${geminiModels.length} models`);
        console.log('Gemini models:', geminiModels);
      }

      // Check for expected models
      const hasFlash = geminiModels.some(m => m.includes('flash'));
      const hasPro = geminiModels.some(m => m.includes('pro'));

      logTest('get_provider_models - Gemini has flash models', hasFlash);
      logTest('get_provider_models - Gemini has pro models', hasPro);
    }
  } catch (error) {
    logTest('get_provider_models - Gemini executes', false, error.message);
  }

  // Test Anthropic models
  try {
    const anthropicModels = await window.__TAURI__.invoke('get_provider_models', {
      provider: 'anthropic'
    });

    if (!Array.isArray(anthropicModels)) {
      logTest('get_provider_models - Anthropic returns array', false, 'Not an array');
    } else {
      logTest('get_provider_models - Anthropic returns array', true);

      if (anthropicModels.length === 0) {
        logTest('get_provider_models - Anthropic has models', false, 'Empty array');
      } else {
        logTest('get_provider_models - Anthropic has models', true, `${anthropicModels.length} models`);
        console.log('Anthropic models:', anthropicModels);
      }

      // Check for expected models
      const hasSonnet = anthropicModels.some(m => m.includes('sonnet'));
      const hasOpus = anthropicModels.some(m => m.includes('opus'));

      logTest('get_provider_models - Anthropic has sonnet', hasSonnet);
      logTest('get_provider_models - Anthropic has opus', hasOpus);
    }
  } catch (error) {
    logTest('get_provider_models - Anthropic executes', false, error.message);
  }

  // Test invalid provider
  try {
    const invalidModels = await window.__TAURI__.invoke('get_provider_models', {
      provider: 'invalid-provider'
    });
    logTest('get_provider_models - Invalid provider returns error', false, 'Should have thrown error');
  } catch (error) {
    logTest('get_provider_models - Invalid provider returns error', true);
  }
}

// Test 3: Detect Provider From Key
async function testDetectProviderFromKey() {
  console.log('\n📋 Test 3: detect_provider_from_key');

  // Test Anthropic key pattern
  try {
    const result1 = await window.__TAURI__.invoke('detect_provider_from_key', {
      apiKey: 'sk-ant-api03-test123456789'
    });

    if (result1 === 'anthropic') {
      logTest('detect_provider_from_key - Detects Anthropic', true);
    } else {
      logTest('detect_provider_from_key - Detects Anthropic', false, `Got: ${result1}`);
    }
  } catch (error) {
    logTest('detect_provider_from_key - Detects Anthropic', false, error.message);
  }

  // Test Gemini key pattern
  try {
    const result2 = await window.__TAURI__.invoke('detect_provider_from_key', {
      apiKey: 'AIzaSyTest123456789'
    });

    if (result2 === 'gemini') {
      logTest('detect_provider_from_key - Detects Gemini', true);
    } else {
      logTest('detect_provider_from_key - Detects Gemini', false, `Got: ${result2}`);
    }
  } catch (error) {
    logTest('detect_provider_from_key - Detects Gemini', false, error.message);
  }

  // Test invalid key
  try {
    const result3 = await window.__TAURI__.invoke('detect_provider_from_key', {
      apiKey: 'invalid-key-123'
    });

    if (result3 === null) {
      logTest('detect_provider_from_key - Returns null for invalid', true);
    } else {
      logTest('detect_provider_from_key - Returns null for invalid', false, `Got: ${result3}`);
    }
  } catch (error) {
    logTest('detect_provider_from_key - Returns null for invalid', false, error.message);
  }

  // Test short Anthropic prefix
  try {
    const result4 = await window.__TAURI__.invoke('detect_provider_from_key', {
      apiKey: 'sk-ant-test'
    });

    if (result4 === 'anthropic') {
      logTest('detect_provider_from_key - Detects short Anthropic prefix', true);
    } else {
      logTest('detect_provider_from_key - Detects short Anthropic prefix', false, `Got: ${result4}`);
    }
  } catch (error) {
    logTest('detect_provider_from_key - Detects short Anthropic prefix', false, error.message);
  }
}

// Test 4: Validate API Key
async function testValidateApiKey() {
  console.log('\n📋 Test 4: validate_api_key');

  // Test Gemini key validation (format only)
  try {
    const result1 = await window.__TAURI__.invoke('validate_api_key', {
      provider: 'gemini',
      apiKey: 'AIzaSyTest1234567890123456789012'
    });

    if (typeof result1 === 'boolean') {
      logTest('validate_api_key - Returns boolean', true);
      logTest('validate_api_key - Gemini format validation', result1);
    } else {
      logTest('validate_api_key - Returns boolean', false, `Got: ${typeof result1}`);
    }
  } catch (error) {
    logTest('validate_api_key - Gemini executes', false, error.message);
  }

  // Test Anthropic key validation
  try {
    const result2 = await window.__TAURI__.invoke('validate_api_key', {
      provider: 'anthropic',
      apiKey: 'sk-ant-api03-test123456789012345678901234567890'
    });

    if (typeof result2 === 'boolean') {
      logTest('validate_api_key - Anthropic returns boolean', true);
    } else {
      logTest('validate_api_key - Anthropic returns boolean', false, `Got: ${typeof result2}`);
    }
  } catch (error) {
    logTest('validate_api_key - Anthropic executes', false, error.message);
  }

  // Test short/invalid key
  try {
    const result3 = await window.__TAURI__.invoke('validate_api_key', {
      provider: 'gemini',
      apiKey: 'short'
    });

    if (result3 === false) {
      logTest('validate_api_key - Rejects short key', true);
    } else {
      logTest('validate_api_key - Rejects short key', false, 'Should be false');
    }
  } catch (error) {
    logTest('validate_api_key - Rejects short key', false, error.message);
  }
}

// Test 5: Save and Get Config
async function testSaveAndGetConfig() {
  console.log('\n📋 Test 5: save_ai_config & get_ai_config');

  // Test save config
  try {
    const savedConfig = await window.__TAURI__.invoke('save_ai_config', {
      provider: 'gemini',
      apiKey: 'AIzaSyTestKey123456789',
      model: 'gemini-2.0-flash'
    });

    if (savedConfig && savedConfig.provider === 'gemini') {
      logTest('save_ai_config - Saves Gemini config', true);

      // Check structure
      const hasId = !!savedConfig.id;
      const hasProvider = savedConfig.provider === 'gemini';
      const hasModel = savedConfig.model === 'gemini-2.0-flash';
      const hasKey = savedConfig.apiKey === 'AIzaSyTestKey123456789';

      logTest('save_ai_config - Returns ID', hasId);
      logTest('save_ai_config - Returns correct provider', hasProvider);
      logTest('save_ai_config - Returns correct model', hasModel);
      logTest('save_ai_config - Returns correct API key', hasKey);

      console.log('Saved config:', savedConfig);
    } else {
      logTest('save_ai_config - Saves Gemini config', false, 'Invalid structure');
    }
  } catch (error) {
    logTest('save_ai_config - Saves Gemini config', false, error.message);
  }

  // Test get config
  try {
    const config = await window.__TAURI__.invoke('get_ai_config');

    if (config && config.provider === 'gemini') {
      logTest('get_ai_config - Retrieves saved config', true);
      logTest('get_ai_config - Config matches saved', config.model === 'gemini-2.0-flash');
      console.log('Retrieved config:', config);
    } else if (config === null) {
      logTest('get_ai_config - Retrieves saved config', false, 'No config found');
    } else {
      logTest('get_ai_config - Retrieves saved config', false, 'Wrong provider');
    }
  } catch (error) {
    logTest('get_ai_config - Retrieves saved config', false, error.message);
  }

  // Test save Anthropic config
  try {
    const anthropicConfig = await window.__TAURI__.invoke('save_ai_config', {
      provider: 'anthropic',
      apiKey: 'sk-ant-api03-test123456789',
      model: 'claude-sonnet-4-5-20250929'
    });

    if (anthropicConfig && anthropicConfig.provider === 'anthropic') {
      logTest('save_ai_config - Saves Anthropic config', true);
      console.log('Saved Anthropic config:', anthropicConfig);
    } else {
      logTest('save_ai_config - Saves Anthropic config', false);
    }
  } catch (error) {
    logTest('save_ai_config - Saves Anthropic config', false, error.message);
  }

  // Verify Anthropic config is now most recent
  try {
    const latestConfig = await window.__TAURI__.invoke('get_ai_config');

    if (latestConfig && latestConfig.provider === 'anthropic') {
      logTest('get_ai_config - Returns most recent config', true);
    } else {
      logTest('get_ai_config - Returns most recent config', false, 'Should be Anthropic');
    }
  } catch (error) {
    logTest('get_ai_config - Returns most recent config', false, error.message);
  }
}

// Test 6: Invoke AI (will fail without real API key, but tests command exists)
async function testInvokeAi() {
  console.log('\n📋 Test 6: invoke_ai (command availability)');

  try {
    // This will fail because we don't have a valid API key configured
    // But we can check if the command exists and returns proper error
    await window.__TAURI__.invoke('invoke_ai', {
      messages: [{ role: 'user', content: 'test' }],
      systemPrompt: null,
      workspaceId: null,
      phase: null
    });

    // If we get here, either command worked (unlikely without API key)
    // or there's an issue
    logTest('invoke_ai - Command exists', true, 'Unexpected success');

  } catch (error) {
    const errorMsg = error.toString();

    // Check if error is about missing/invalid API key (expected)
    if (errorMsg.includes('not configured') ||
        errorMsg.includes('No AI provider') ||
        errorMsg.includes('API') ||
        errorMsg.includes('key')) {
      logTest('invoke_ai - Command exists', true, 'Returns expected error');
      logTest('invoke_ai - Error message mentions API', true);
    } else {
      logTest('invoke_ai - Command exists', false, errorMsg);
    }
  }
}

// Export for console use
window.runAllTests = runAllTests;
window.TEST_RESULTS = TEST_RESULTS;

console.log('✅ Test suite loaded!');
console.log('📋 Run: await runAllTests()');
console.log('');
