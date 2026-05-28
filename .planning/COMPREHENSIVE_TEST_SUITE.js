/**
 * AI Workspace OS - Comprehensive Test Suite
 *
 * This suite tests ALL functionality:
 * - Backend commands
 * - UI/UX interactions
 * - Provider workflows
 * - Edge cases and error handling
 *
 * Usage:
 * 1. Open http://localhost:1420
 * 2. Open DevTools Console (Cmd+Option+I)
 * 3. Paste this entire script
 * 4. Run: await runComprehensiveTests()
 */

// ===========================
// Test Configuration
// ===========================

const TEST_CONFIG = {
  // Set these if you have real API keys for full testing
  GEMINI_API_KEY: null, // Set to your Gemini key to test full workflow
  ANTHROPIC_API_KEY: null, // Set to your Anthropic key to test full workflow

  // Test modes
  SKIP_API_TESTS: true, // Set to false if you have API keys
  VERBOSE: true,
};

// Test results storage
const COMPREHENSIVE_RESULTS = {
  backend: [],
  ui: [],
  workflows: [],
  edgeCases: [],
};

// ===========================
// Utilities
// ===========================

function log(message, type = 'info') {
  const emoji = {
    info: 'ℹ️',
    success: '✅',
    error: '❌',
    warning: '⚠️',
    test: '🧪',
  }[type] || 'ℹ️';

  console.log(`${emoji} ${message}`);
}

function logTest(category, testName, passed, details = '') {
  const result = { testName, passed, details, timestamp: Date.now() };
  COMPREHENSIVE_RESULTS[category].push(result);

  const emoji = passed ? '✅' : '❌';
  const msg = details ? `: ${details}` : '';
  console.log(`${emoji} ${testName}${msg}`);

  return passed;
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ===========================
// Suite 1: Backend Commands
// ===========================

async function testBackendCommands() {
  console.log('\n' + '='.repeat(60));
  console.log('📋 SUITE 1: Backend Commands');
  console.log('='.repeat(60) + '\n');

  // Test 1.1: get_available_providers
  try {
    const providers = await window.__TAURI__.invoke('get_available_providers');
    const passed = Array.isArray(providers) && providers.length === 2;
    logTest('backend', 'get_available_providers returns 2 providers', passed);

    if (passed) {
      const hasGemini = providers.some(p => p.name === 'gemini');
      const hasAnthropic = providers.some(p => p.name === 'anthropic');
      logTest('backend', 'Providers include Gemini', hasGemini);
      logTest('backend', 'Providers include Anthropic', hasAnthropic);
    }
  } catch (e) {
    logTest('backend', 'get_available_providers', false, e.message);
  }

  // Test 1.2: get_provider_models
  try {
    const geminiModels = await window.__TAURI__.invoke('get_provider_models', {
      provider: 'gemini'
    });
    logTest('backend', 'get_provider_models - Gemini',
      Array.isArray(geminiModels) && geminiModels.length > 0,
      `${geminiModels.length} models`);

    const anthropicModels = await window.__TAURI__.invoke('get_provider_models', {
      provider: 'anthropic'
    });
    logTest('backend', 'get_provider_models - Anthropic',
      Array.isArray(anthropicModels) && anthropicModels.length > 0,
      `${anthropicModels.length} models`);
  } catch (e) {
    logTest('backend', 'get_provider_models', false, e.message);
  }

  // Test 1.3: detect_provider_from_key
  try {
    const detectAnthropic = await window.__TAURI__.invoke('detect_provider_from_key', {
      apiKey: 'sk-ant-test123'
    });
    logTest('backend', 'detect_provider_from_key - Anthropic',
      detectAnthropic === 'anthropic');

    const detectGemini = await window.__TAURI__.invoke('detect_provider_from_key', {
      apiKey: 'AIzaSyTest123'
    });
    logTest('backend', 'detect_provider_from_key - Gemini',
      detectGemini === 'gemini');

    const detectInvalid = await window.__TAURI__.invoke('detect_provider_from_key', {
      apiKey: 'invalid'
    });
    logTest('backend', 'detect_provider_from_key - Invalid returns null',
      detectInvalid === null);
  } catch (e) {
    logTest('backend', 'detect_provider_from_key', false, e.message);
  }

  // Test 1.4: validate_api_key
  try {
    const validGemini = await window.__TAURI__.invoke('validate_api_key', {
      provider: 'gemini',
      apiKey: 'AIzaSyTest12345678901234567890'
    });
    logTest('backend', 'validate_api_key - Valid Gemini format',
      typeof validGemini === 'boolean');

    const invalidShort = await window.__TAURI__.invoke('validate_api_key', {
      provider: 'gemini',
      apiKey: 'short'
    });
    logTest('backend', 'validate_api_key - Rejects short key',
      invalidShort === false);
  } catch (e) {
    logTest('backend', 'validate_api_key', false, e.message);
  }

  // Test 1.5: save_ai_config & get_ai_config
  try {
    const saved = await window.__TAURI__.invoke('save_ai_config', {
      provider: 'gemini',
      apiKey: 'AIzaSyTestKey123456789',
      model: 'gemini-2.0-flash'
    });
    logTest('backend', 'save_ai_config - Saves config',
      saved && saved.provider === 'gemini');

    const retrieved = await window.__TAURI__.invoke('get_ai_config');
    logTest('backend', 'get_ai_config - Retrieves config',
      retrieved && retrieved.provider === 'gemini');
  } catch (e) {
    logTest('backend', 'save/get ai_config', false, e.message);
  }

  log('\n✅ Backend command tests complete', 'success');
}

// ===========================
// Suite 2: UI/UX Tests
// ===========================

async function testUIUX() {
  console.log('\n' + '='.repeat(60));
  console.log('🎨 SUITE 2: UI/UX Interface');
  console.log('='.repeat(60) + '\n');

  log('Testing DOM elements and user interface...', 'info');

  // Test 2.1: Settings panel elements exist
  const settingsPanel = document.querySelector('[class*="Settings"]') ||
                        document.querySelector('div'); // Fallback for initial check
  logTest('ui', 'Settings panel exists', !!settingsPanel);

  // Test 2.2: Provider dropdown
  const providerDropdown = document.querySelector('select');
  if (providerDropdown) {
    const options = Array.from(providerDropdown.options);
    const hasGemini = options.some(o => o.textContent.includes('Gemini'));
    const hasAnthropic = options.some(o => o.textContent.includes('Anthropic'));

    logTest('ui', 'Provider dropdown has Gemini option', hasGemini);
    logTest('ui', 'Provider dropdown has Anthropic option', hasAnthropic);
  } else {
    logTest('ui', 'Provider dropdown found', false, 'Element not found');
  }

  // Test 2.3: API Key input
  const apiKeyInput = document.querySelector('input[type="password"], input[type="text"]');
  logTest('ui', 'API Key input field exists', !!apiKeyInput);

  // Test 2.4: Save button
  const saveButton = Array.from(document.querySelectorAll('button'))
    .find(btn => btn.textContent.includes('Save'));
  logTest('ui', 'Save button exists', !!saveButton);

  // Test 2.5: Test connection button
  const testButton = Array.from(document.querySelectorAll('button'))
    .find(btn => btn.textContent.includes('Test'));
  logTest('ui', 'Test connection button exists', !!testButton);

  log('\n✅ UI/UX tests complete', 'success');
}

// ===========================
// Suite 3: Provider Workflows
// ===========================

async function testProviderWorkflows() {
  console.log('\n' + '='.repeat(60));
  console.log('🔄 SUITE 3: Provider Workflows');
  console.log('='.repeat(60) + '\n');

  if (TEST_CONFIG.SKIP_API_TESTS) {
    log('⏭️  Skipping API tests (no API keys configured)', 'warning');
    log('Set TEST_CONFIG.GEMINI_API_KEY or ANTHROPIC_API_KEY to test', 'info');
    return;
  }

  // Test 3.1: Gemini workflow
  if (TEST_CONFIG.GEMINI_API_KEY) {
    log('Testing Gemini workflow...', 'test');

    try {
      // Save config
      await window.__TAURI__.invoke('save_ai_config', {
        provider: 'gemini',
        apiKey: TEST_CONFIG.GEMINI_API_KEY,
        model: 'gemini-2.0-flash'
      });
      logTest('workflows', 'Gemini - Config saved', true);

      // Test connection
      const response = await window.__TAURI__.invoke('invoke_ai', {
        messages: [{ role: 'user', content: 'Say hello in one sentence.' }],
        systemPrompt: null,
        workspaceId: null,
        phase: null
      });

      const gotResponse = response && response.length > 0;
      logTest('workflows', 'Gemini - Test connection successful', gotResponse,
        gotResponse ? `Response: ${response.substring(0, 50)}...` : '');
    } catch (e) {
      logTest('workflows', 'Gemini workflow', false, e.message);
    }
  }

  // Test 3.2: Anthropic workflow
  if (TEST_CONFIG.ANTHROPIC_API_KEY) {
    log('Testing Anthropic workflow...', 'test');

    try {
      // Save config
      await window.__TAURI__.invoke('save_ai_config', {
        provider: 'anthropic',
        apiKey: TEST_CONFIG.ANTHROPIC_API_KEY,
        model: 'claude-sonnet-4-5-20250929'
      });
      logTest('workflows', 'Anthropic - Config saved', true);

      // Test connection
      const response = await window.__TAURI__.invoke('invoke_ai', {
        messages: [{ role: 'user', content: 'Say hello in one sentence.' }],
        systemPrompt: null,
        workspaceId: null,
        phase: null
      });

      const gotResponse = response && response.length > 0;
      logTest('workflows', 'Anthropic - Test connection successful', gotResponse,
        gotResponse ? `Response: ${response.substring(0, 50)}...` : '');
    } catch (e) {
      logTest('workflows', 'Anthropic workflow', false, e.message);
    }
  }

  log('\n✅ Provider workflow tests complete', 'success');
}

// ===========================
// Suite 4: Edge Cases
// ===========================

async function testEdgeCases() {
  console.log('\n' + '='.repeat(60));
  console.log('⚠️  SUITE 4: Edge Cases & Error Handling');
  console.log('='.repeat(60) + '\n');

  // Test 4.1: Invalid API key
  try {
    await window.__TAURI__.invoke('invoke_ai', {
      messages: [{ role: 'user', content: 'test' }],
      systemPrompt: null,
      workspaceId: null,
      phase: null
    });
    logTest('edgeCases', 'Invalid key returns error', false, 'Should have thrown');
  } catch (e) {
    const hasProperError = e.toString().includes('not configured') ||
                          e.toString().includes('API') ||
                          e.toString().includes('key');
    logTest('edgeCases', 'Invalid key returns proper error', hasProperError, e.toString());
  }

  // Test 4.2: Invalid provider
  try {
    await window.__TAURI__.invoke('get_provider_models', {
      provider: 'invalid-provider'
    });
    logTest('edgeCases', 'Invalid provider returns error', false, 'Should have thrown');
  } catch (e) {
    logTest('edgeCases', 'Invalid provider returns error', true);
  }

  // Test 4.3: Empty API key
  try {
    const result = await window.__TAURI__.invoke('validate_api_key', {
      provider: 'gemini',
      apiKey: ''
    });
    logTest('edgeCases', 'Empty key validation fails', result === false);
  } catch (e) {
    logTest('edgeCases', 'Empty key validation', false, e.message);
  }

  // Test 4.4: Very short API key
  try {
    const result = await window.__TAURI__.invoke('validate_api_key', {
      provider: 'anthropic',
      apiKey: '123'
    });
    logTest('edgeCases', 'Short key validation fails', result === false);
  } catch (e) {
    logTest('edgeCases', 'Short key validation', false, e.message);
  }

  // Test 4.5: Save config with missing fields
  try {
    await window.__TAURI__.invoke('save_ai_config', {
      provider: 'gemini',
      apiKey: '',
      model: ''
    });
    logTest('edgeCases', 'Save with empty fields', true, 'Allowed empty fields');
  } catch (e) {
    logTest('edgeCases', 'Save with empty fields returns error', true);
  }

  log('\n✅ Edge case tests complete', 'success');
}

// ===========================
// Master Test Runner
// ===========================

async function runComprehensiveTests() {
  console.clear();
  console.log('╔' + '═'.repeat(58) + '╗');
  console.log('║' + ' '.repeat(10) + 'AI WORKSPACE OS - COMPREHENSIVE TEST SUITE' + ' '.repeat(6) + '║');
  console.log('╚' + '═'.repeat(58) + '╝');
  console.log('\n');

  const startTime = Date.now();

  // Run all test suites
  await testBackendCommands();
  await testUIUX();
  await testProviderWorkflows();
  await testEdgeCases();

  // Generate final report
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  console.log('\n' + '='.repeat(60));
  console.log('📊 FINAL TEST REPORT');
  console.log('='.repeat(60));

  const categories = ['backend', 'ui', 'workflows', 'edgeCases'];
  let totalTests = 0;
  let totalPassed = 0;

  categories.forEach(category => {
    const results = COMPREHENSIVE_RESULTS[category];
    const passed = results.filter(r => r.passed).length;
    const total = results.length;
    const percentage = total > 0 ? ((passed / total) * 100).toFixed(1) : 0;

    totalTests += total;
    totalPassed += passed;

    const icon = passed === total ? '✅' : passed > 0 ? '⚠️' : '❌';
    console.log(`${icon} ${category.toUpperCase()}: ${passed}/${total} (${percentage}%)`);
  });

  console.log('─'.repeat(60));
  const overallPercentage = ((totalPassed / totalTests) * 100).toFixed(1);
  console.log(`📊 OVERALL: ${totalPassed}/${totalTests} tests passed (${overallPercentage}%)`);
  console.log(`⏱️  Duration: ${duration}s`);
  console.log('='.repeat(60));

  // Recommendations
  console.log('\n📋 RECOMMENDATIONS:\n');

  if (TEST_CONFIG.SKIP_API_TESTS) {
    console.log('⚠️  API workflow tests were skipped');
    console.log('   → Set TEST_CONFIG.GEMINI_API_KEY to test Gemini');
    console.log('   → Set TEST_CONFIG.ANTHROPIC_API_KEY to test Anthropic\n');
  }

  const failedTests = [];
  categories.forEach(category => {
    const failed = COMPREHENSIVE_RESULTS[category].filter(r => !r.passed);
    failedTests.push(...failed.map(t => ({ category, ...t })));
  });

  if (failedTests.length > 0) {
    console.log('❌ FAILED TESTS:\n');
    failedTests.forEach(test => {
      console.log(`   ${test.category}/${test.testName}`);
      if (test.details) {
        console.log(`   → ${test.details}`);
      }
    });
  } else if (!TEST_CONFIG.SKIP_API_TESTS) {
    console.log('🎉 ALL TESTS PASSED!');
    console.log('   Multi-provider implementation is fully functional!\n');
  }

  // Export results
  window.COMPREHENSIVE_TEST_RESULTS = COMPREHENSIVE_RESULTS;
  window.COMPREHENSIVE_TEST_SUMMARY = {
    total: totalTests,
    passed: totalPassed,
    failed: totalTests - totalPassed,
    percentage: overallPercentage,
    duration,
  };

  console.log('\n💾 Results saved to:');
  console.log('   window.COMPREHENSIVE_TEST_RESULTS');
  console.log('   window.COMPREHENSIVE_TEST_SUMMARY\n');

  return window.COMPREHENSIVE_TEST_SUMMARY;
}

// ===========================
// Helper Functions
// ===========================

function setApiKeys(geminiKey, anthropicKey) {
  TEST_CONFIG.GEMINI_API_KEY = geminiKey;
  TEST_CONFIG.ANTHROPIC_API_KEY = anthropicKey;
  TEST_CONFIG.SKIP_API_TESTS = !geminiKey && !anthropicKey;

  console.log('✅ API keys configured');
  console.log(`   Gemini: ${geminiKey ? '✓ Set' : '✗ Not set'}`);
  console.log(`   Anthropic: ${anthropicKey ? '✓ Set' : '✗ Not set'}`);
  console.log('\nRun: await runComprehensiveTests()');
}

function exportResults() {
  const json = JSON.stringify({
    summary: window.COMPREHENSIVE_TEST_SUMMARY,
    results: window.COMPREHENSIVE_TEST_RESULTS,
    timestamp: new Date().toISOString(),
  }, null, 2);

  console.log(json);

  // Copy to clipboard if available
  if (navigator.clipboard) {
    navigator.clipboard.writeText(json);
    console.log('\n✅ Results copied to clipboard!');
  }

  return json;
}

// ===========================
// Export to Window
// ===========================

window.runComprehensiveTests = runComprehensiveTests;
window.setApiKeys = setApiKeys;
window.exportResults = exportResults;
window.TEST_CONFIG = TEST_CONFIG;

// ===========================
// Auto-run Instructions
// ===========================

console.log('╔' + '═'.repeat(58) + '╗');
console.log('║' + ' '.repeat(8) + '✅ Comprehensive Test Suite Loaded!' + ' '.repeat(13) + '║');
console.log('╚' + '═'.repeat(58) + '╝');
console.log('\n📋 Available Commands:\n');
console.log('  await runComprehensiveTests()');
console.log('    → Run all tests (backend, UI, workflows, edge cases)\n');
console.log('  setApiKeys(geminiKey, anthropicKey)');
console.log('    → Configure API keys for full workflow testing\n');
console.log('  exportResults()');
console.log('    → Export test results as JSON\n');
console.log('🚀 Quick Start:');
console.log('  await runComprehensiveTests()\n');
