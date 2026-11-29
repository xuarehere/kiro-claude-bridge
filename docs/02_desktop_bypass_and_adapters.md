# 02. Claude Desktop cEt Bypass, Adapters & Demo Sandbox Isolation

[← Proxy & Routing](01_proxy_and_routing.md) | [Next: Architecture & Operations →](03_architecture_and_ops.md)

---

## 1. Solving Claude Desktop's `cEt` Non-Anthropic Filter

Recent builds of **Claude Desktop** enforce an internal client-side filter regex (`cEt`) that strips or disables third-party vendor identifiers (`deepseek`, `qwen`, `glm`, `minimax`, `gpt`, `grok`, `kimi`, etc.) from custom API model selectors.

To unlock all Kiro-hosted models inside Claude Desktop cleanly without binary patching the Electron bundle, `src/proxy/model-router.js` defines `COMPLIANT_NAME_MAP`:

```js
'deepseek-3.2'     -> 'claude-kiro-v32'
'qwen3-coder-next' -> 'claude-kiro-coder'
'glm-5'            -> 'claude-kiro-general5'
'minimax-m2.5'     -> 'claude-kiro-m25'
'minimax-m2.1'     -> 'claude-kiro-m21'
'grok-4.7'         -> 'claude-kiro-xai'
'kimi-k3'          -> 'claude-kiro-moon3'
```

Every mapped identifier begins with `claude-` and contains zero substrings matched by Claude Desktop's `cEt` filter regex (verified by automated assertions in [tests/model-router.test.js](../tests/model-router.test.js)). When Claude Desktop sends `model: "claude-kiro-coder"`, the proxy resolves it straight back to `qwen3-coder-next`.

---

## 2. Reversible Host Adapters & Atomic Snapshots

| Adapter Module | Target Client Config | Reversible Backup Strategy |
| :--- | :--- | :--- |
| `src/adapters/claude-desktop.js` | Claude Desktop configuration store | Saves timestamped initial/pre-write snapshot via `backup-manager.js`; syncs compliant `claude-kiro-*` models with localized suffixes (` ★Default`, ` ⚡Cached` when `lang === 'en'`, or Chinese equivalents when `lang === 'zh'`). |
| `src/adapters/claude-code.js` | User shell / `~/.claude.json` environment toggle | Switches `ANTHROPIC_BASE_URL` between `http://127.0.0.1:3456` and original user settings without losing existing keys. |
| `src/adapters/cc-switch.js` | CC-Switch integration profile (optional) | Detects compatible profiles non-destructively when installed. |

Running **`npm run restore`** (or **`scripts/restore-original.bat`** on Windows) restores every modified configuration file cleanly from `.backups/`.

---

## 3. Isolated Zero-Login `--demo` Mode (`src/kiro/demo-mode.js`)

For hackathon judging, CI exploration, and security audits on unauthenticated machines:

- Activated ONLY via explicit `--demo` CLI flag, `npm run demo`, or `KIRO_DEMO_MODE=1`.
- **Synthetic Sandbox Auth**: `getDemoAuthStatus()` and `getDemoTokenData()` return non-secret placeholder status (`provider: 'Kiro Demo Sandbox'`, `tokenRedacted: true`) so UI badges, catalog inspection, and `/api/status` succeed offline.
- **Full 20-Model A–Z Catalog**: Serves all 10 Kiro native Claude entries (including the Claude 5.5 trio) plus all 10 built-in Kiro cloud models without upstream network requests.
- **Realistic Multi-Protocol Completions**: `generateDemoStream()` responds cleanly across `/v1/messages`, `/v1/chat/completions`, `/v1/responses`, and Dashboard Playground requests with accurate SSE framing.
- **Read-Only Host Guard**: In `src/web/web-server.js`, all mutating endpoints (`/api/sync-models`, `/api/switch-kiro`, `/api/restore-original`, `/api/models/refresh`) skip editing real `~/.claude/settings.json` or Claude Desktop files while Demo Mode is active and return `{ success: true, demoSimulated: true, ... }` so reviewers can click every dashboard button safely without touching host state.
