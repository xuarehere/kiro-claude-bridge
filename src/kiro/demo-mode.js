// Zero-login local demo sandbox for judges and first-time evaluation (--demo / KIRO_DEMO_MODE=1).

export function isDemoMode() {
  return process.env.KIRO_DEMO_MODE === '1' || process.env.KIRO_DEMO_MODE === 'true';
}

export function enableDemoMode() {
  process.env.KIRO_DEMO_MODE = '1';
}

export function disableDemoMode() {
  delete process.env.KIRO_DEMO_MODE;
}

export function getDemoAuthStatus() {
  return {
    authenticated: true,
    provider: 'Kiro Demo Sandbox',
    authMethod: 'zero-login-loopback',
    profileArn: 'arn:aws:codewhisperer:us-east-1:000000000000:profile/DEMO-SANDBOX',
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    isExpired: false,
    canAutoRefresh: false,
    demoMode: true,
  };
}

export function getDemoTokenData() {
  return {
    accessToken: 'demo-loopback-credential', // pragma: allowlist secret
    ...getDemoAuthStatus(),
  };
}

function extractLastUserPrompt(messages = []) {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg?.role !== 'user') continue;
    if (typeof msg.content === 'string') return msg.content.trim();
    if (Array.isArray(msg.content)) {
      const txt = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join(' ').trim();
      if (txt) return txt;
    }
  }
  return 'Hello';
}

/**
 * Deterministic loopback stream generator demonstrating effort pass-through,
 * live routing, and SSE chunk delivery without external credentials.
 */
export async function* generateDemoStream({ modelId, messages, additionalModelRequestFields } = {}) {
  const promptPreview = extractLastUserPrompt(messages).slice(0, 80);
  const effort =
    additionalModelRequestFields?.reasoning?.effort ||
    additionalModelRequestFields?.output_config?.effort ||
    'fixed';

  const parts = [
    `[Demo Sandbox] `,
    `Routed to ${modelId || 'gpt-5.6-sol'} `,
    `(effort=${effort}). `,
    `Echo check: "${promptPreview}" -> Ready for Claude Desktop, Claude Code CLI & OpenAI SDKs.`,
  ];

  for (const part of parts) {
    await new Promise((r) => setTimeout(r, 25));
    yield { type: 'content', content: part };
  }

  yield { type: 'metering', usage: { credits: 0.01 } };
}
