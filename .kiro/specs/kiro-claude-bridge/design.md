# Design & Correctness Specification — Kiro-Claude-Bridge

## 1. System Architecture & Data Flow

```
Claude Code / Desktop / OpenAI Clients
        │  HTTP POST (127.0.0.1:3456)
        ▼
┌────────────────────────────────────────────────────────────────┐
│ Proxy Gateway (src/proxy/server.js)                            │
│  ├─ /v1/messages (+ count_tokens)                              │
│  ├─ /v1/chat/completions                                       │
│  ├─ /v1/responses                                              │
│  └─ /v1/models                                                 │
│         │                                                      │
│         ▼                                                      │
│ Model Router (src/proxy/model-router.js)                       │
│  └─ COMPLIANT_NAME_MAP + resolveEffectiveModel(model, catalog) │
│         │                                                      │
│         ├──► Normal Mode: Kiro Auth + AWS Q EventStream        │
│         │                 (src/kiro/auth.js + runtime.js)      │
│         └──► --demo Mode: Loopback Demo Synthesizer            │
│                           (src/kiro/demo-mode.js)              │
└────────────────────────────────────────────────────────────────┘
        ▲
        │  Loopback Control & Live Status (127.0.0.1:3457)
┌────────────────────────────────────────────────────────────────┐
│ Web Dashboard (src/web/web-server.js + src/web/static/*)       │
│  ├─ Bilingual i18n (en.json / zh-CN.json, default: en)         │
│  ├─ Dual-Theme WCAG CSS + Inline SVGs (icons.js)               │
│  ├─ Reversible Adapters (claude-desktop.js / claude-code.js)   │
│  └─ Read-only Demo Guard (prevents host file writes in demo)   │
└────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Module Interfaces & State Boundaries

| Module | Primary Exports | Responsibility | Failure / Fallback Strategy |
| :--- | :--- | :--- | :--- |
| `src/kiro/demo-mode.js` | `isDemoMode`, `enableDemoMode`, `getDemoAuthStatus`, `getDemoTokenData`, `generateDemoStream` | Explicit sandbox simulation for judge evaluation without Kiro login. | Activated only by `--demo`, `KIRO_DEMO_MODE=1`, or `enableDemoMode()`. |
| `src/kiro/auth.js` | `getAuthStatus`, `getAccessToken`, `readKiroToken`, `writeKiroToken`, `isTokenExpired` | Reads `~/.aws/sso/cache/kiro-auth-token.json` and auto-refreshes IDC/Social tokens; returns sandbox status in demo mode. | Refreshes expiring tokens lazily; returns explicit `authenticated: false` instead of crashing. |
| `src/kiro/catalog.js` | `getNormalizedModelList`, `refreshModelCatalog`, `parseModelEffortSchema`, `KIRO_NATIVE_CLAUDE_MODELS` | Fetches Kiro `listAvailableModels`, merges native Claude models, preserves effort schemas, sorts strictly A–Z. | Falls back to 10 cached Kiro cloud + 10 native Claude models when upstream or offline. |
| `src/proxy/model-router.js` | `COMPLIANT_NAME_MAP`, `resolveEffectiveModel`, `resolveCatalogModelMeta` | Maps `claude-kiro-*` Desktop IDs and rotated tiers onto live wire targets while retaining original metadata. | Falls back cleanly to active default / fast-tier live model if requested wire ID rotated. |
| `src/proxy/server.js` | `createProxyApp`, `startProxyServer` | Translates Anthropic / OpenAI requests into Kiro Conversation calls (or demo stream) on `127.0.0.1`. | Emits formatted Anthropic/OpenAI JSON error payloads; cleans timers and sockets on close. |
| `src/web/web-server.js` | `createWebApp`, `startWebServer` | Zero-CDN dashboard backend, `/api/status`, `/api/models`, `/api/playground/chat`, adapter toggles. | Rejects host-file mutations when `isDemoMode()` is enabled. |
| `src/adapters/claude-desktop.js` | `syncClaudeDesktopModels`, `getClaudeDesktopCurrentConfig` | Injects `claude-kiro-*` models + localized (`en`/`zh`) tags into Claude Desktop config with atomic backups. | Creates pre-edit snapshot via `backup-manager.js`; restores cleanly via `scripts/restore.js`. |
| `src/config/runtime-config.js` | `loadBridgeConfig`, `saveBridgeConfig` | Reads/writes persisted `proxyPort` and `webPort` overrides (`config/bridge-config.json`). | Falls back to defaults (`3456`, `3457`) if file is absent or malformed. |

---

## 3. Formal Correctness Properties & Traceability

- **Property 1 (cEt Regex Bypass Invariance)**: For every key–value entry in `COMPLIANT_NAME_MAP`, the mapped identifier starts with `claude-` and MUST NOT match Claude Desktop's `cEt` filter regex.
  - *Verified by*: `tests/model-router.test.js`
- **Property 2 (Alphabetical Catalog Determinism)**: `getNormalizedModelList()` always contains `Claude Haiku 5.5`, `Claude Opus 5.5`, and `Claude Sonnet 5.5` and returns `models` ordered such that `localeCompare(next.name, undefined, { sensitivity: 'base' }) <= 0`.
  - *Verified by*: `tests/catalog.test.js`, `scripts/verify-full.js`
- **Property 3 (Dynamic Rotation Resilience)**: When Kiro's live catalog rotates flagship or fast-tier models out, `resolveEffectiveModel()` maps flagship requests onto an active flagship/default model and Haiku/Luna requests onto an active fast-tier model while preserving original effort metadata via `resolveCatalogModelMeta()`.
  - *Verified by*: `tests/model-router.test.js`
- **Property 4 (Per-Model Reasoning Effort Persistence)**: Model reasoning effort and adaptive thinking overrides persist atomically via `settings-manager.js` and propagate accurately through API responses.
  - *Verified by*: `tests/settings-manager.test.js`
- **Property 5 (Protocol Compliance & Zero-CDN Shell)**: `/v1/messages/count_tokens`, `/v1/models`, and static web serving operate purely over loopback using local assets without external CDNs.
  - *Verified by*: `tests/proxy-server.test.js`, `scripts/verify-full.js`
- **Property 6 (Zero OS Auto-Start Guarantee)**: No startup/registry/systemd auto-start artifacts exist or are created during normal or demo execution.
  - *Verified by*: `scripts/verify-full.js` (`checkLegacyAutoStart` & Windows Startup dir check)
- **Property 7 (Strict EN/zh-CN i18n Parity)**: `src/web/static/i18n/en.json` and `src/web/static/i18n/zh-CN.json` contain identical key sets and identical `{placeholder}` parameter sets.
  - *Verified by*: `tests/i18n-and-demo.test.js`, `check_release_versions.py --i18n-pair`
- **Property 8 (Demo Sandbox Isolation & Token Redaction)**: In `--demo` mode, chat completions succeed offline across all gateway routes without remote credentials, `/api/status` leaks zero token secrets, and adapter sync endpoints refuse to alter host user configuration files.
  - *Verified by*: `tests/i18n-and-demo.test.js`
