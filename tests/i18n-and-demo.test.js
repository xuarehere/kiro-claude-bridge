import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { enableDemoMode, disableDemoMode, isDemoMode } from '../src/kiro/demo-mode.js';
import { getAuthStatus } from '../src/kiro/auth.js';
import { getNormalizedModelList } from '../src/kiro/catalog.js';
import { createProxyApp } from '../src/proxy/server.js';
import { createWebApp } from '../src/web/web-server.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const STATIC_DIR = path.join(ROOT, 'src', 'web', 'static');

function extractPlaceholders(str) {
  return [...String(str).matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]).sort();
}

async function withServer(app, fn) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections?.();
    });
  }
}

test('en.json and zh-CN.json share identical keys, non-empty values, and matching placeholders', () => {
  const en = JSON.parse(fs.readFileSync(path.join(STATIC_DIR, 'i18n', 'en.json'), 'utf8'));
  const zh = JSON.parse(fs.readFileSync(path.join(STATIC_DIR, 'i18n', 'zh-CN.json'), 'utf8'));

  const enKeys = Object.keys(en).sort();
  const zhKeys = Object.keys(zh).sort();
  assert.deepEqual(enKeys, zhKeys, 'en.json and zh-CN.json must define identical translation keys');
  assert.ok(enKeys.length >= 90, 'Expected rich translation coverage for dashboard UI');

  for (const key of enKeys) {
    assert.equal(typeof en[key], 'string');
    assert.equal(typeof zh[key], 'string');
    assert.ok(en[key].trim().length > 0, `Empty en.json translation for "${key}"`);
    assert.ok(zh[key].trim().length > 0, `Empty zh-CN.json translation for "${key}"`);

    assert.deepEqual(
      extractPlaceholders(en[key]),
      extractPlaceholders(zh[key]),
      `Placeholder mismatch between en.json and zh-CN.json on key "${key}"`
    );
  }
});

test('Web index.html defaults to English, includes bilingual toggle & demo banner, and uses zero CDNs', () => {
  const html = fs.readFileSync(path.join(STATIC_DIR, 'index.html'), 'utf8');
  assert.ok(html.includes('<html lang="en">'), 'index.html must default lang attribute to English ("en")');
  assert.ok(html.includes('id="btn-lang-toggle"'), 'index.html must expose language toggle button');
  assert.ok(html.includes('id="demo-mode-banner"'), 'index.html must include demo mode sandbox banner');
  assert.equal(/cdn\.tailwindcss\.com|unpkg\.com|fonts\.googleapis\.com/i.test(html), false);
});

test('Demo mode (--demo) enables offline A-Z catalog and Anthropic/OpenAI/Responses API routes with zero secrets leaked', async () => {
  const prevDemo = isDemoMode();
  enableDemoMode();
  try {
    const auth = getAuthStatus();
    assert.equal(auth.authenticated, true);
    assert.equal(auth.provider, 'Kiro Demo Sandbox');
    assert.equal('accessToken' in auth, false);
    assert.equal('refreshToken' in auth, false);

    const catalog = await getNormalizedModelList(false);
    assert.equal(catalog.models.length, 20, 'Demo catalog must expose full 20-model matrix');
    assert.ok(catalog.models.some((m) => m.name === 'Claude Opus 5.5'));
    assert.ok(catalog.models.some((m) => m.name === 'Claude Sonnet 5.5'));
    assert.ok(catalog.models.some((m) => m.name === 'Claude Haiku 5.5'));

    // Test Proxy multi-protocol gateway in demo mode
    const proxyApp = createProxyApp();
    await withServer(proxyApp, async (proxyUrl) => {
      // 1. Anthropic /v1/messages (non-stream JSON)
      const anthropicRes = await fetch(`${proxyUrl}/v1/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-opus-5.5',
          max_tokens: 128,
          effort: 'max',
          messages: [{ role: 'user', content: 'Smoke check Anthropic demo routing' }],
        }),
      });
      assert.equal(anthropicRes.status, 200);
      const anthropicJson = await anthropicRes.json();
      assert.ok(anthropicJson.content?.[0]?.text?.length > 10);

      // 2. Anthropic /v1/messages (SSE stream: true)
      const streamRes = await fetch(`${proxyUrl}/v1/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-5.5',
          max_tokens: 128,
          stream: true,
          messages: [{ role: 'user', content: 'Stream smoke check' }],
        }),
      });
      assert.equal(streamRes.status, 200);
      const sseText = await streamRes.text();
      assert.ok(sseText.includes('event: content_block_delta'));
      assert.ok(sseText.includes('event: message_stop'));

      // 3. OpenAI /v1/chat/completions (JSON)
      const oaiRes = await fetch(`${proxyUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'deepseek-3.2',
          messages: [{ role: 'user', content: 'OpenAI compatibility test' }],
        }),
      });
      assert.equal(oaiRes.status, 200);
      const oaiJson = await oaiRes.json();
      assert.ok(oaiJson.choices?.[0]?.message?.content?.length > 10);

      // 4. OpenAI /v1/responses (JSON)
      const respRes = await fetch(`${proxyUrl}/v1/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen3-coder-next',
          input: 'Responses API check',
        }),
      });
      assert.equal(respRes.status, 200);
      const respJson = await respRes.json();
      assert.ok(respJson.output_text?.length > 10 || respJson.output?.[0]?.content?.[0]?.text?.length > 10);
    });

    // Test Web Dashboard endpoints in demo mode
    const webApp = createWebApp();
    await withServer(webApp, async (webUrl) => {
      const statusRes = await fetch(`${webUrl}/api/status`);
      assert.equal(statusRes.status, 200);
      const statusJson = await statusRes.json();
      assert.equal(statusJson.demoMode, true);
      assert.equal(statusJson.defaultLang, 'en');
      assert.equal(statusJson.zeroDependency, true);
      assert.equal(statusJson.autoStartEnabled, false);
      assert.equal(JSON.stringify(statusJson).includes('demo-loopback-credential'), false);

      const enI18nRes = await fetch(`${webUrl}/i18n/en.json`);
      assert.equal(enI18nRes.status, 200);
      const zhI18nRes = await fetch(`${webUrl}/i18n/zh-CN.json`);
      assert.equal(zhI18nRes.status, 200);

      const syncRes = await fetch(`${webUrl}/api/sync-models`, { method: 'POST' });
      assert.equal(syncRes.status, 200);
      const syncJson = await syncRes.json();
      assert.equal(syncJson.demoSimulated, true);
      assert.equal(syncJson.modelCount, 20);

      const refreshRes = await fetch(`${webUrl}/api/models/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true }),
      });
      assert.equal(refreshRes.status, 200);
      const refreshJson = await refreshRes.json();
      assert.equal(refreshJson.demoSimulated, true);
      assert.equal(refreshJson.desktop?.demoSimulated, true);
    });
  } finally {
    if (!prevDemo) disableDemoMode();
  }
});
