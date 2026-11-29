# 01. Multi-Protocol Proxy Gateway & Live-Aware Model Routing

[← Docs Hub](README.md) | [Next: Desktop Bypass & Adapters →](02_desktop_bypass_and_adapters.md)

---

## 1. Architecture Overview

![Kiro-Claude-Bridge English Architecture](demos/images/architecture_en.svg)

Kiro-Claude-Bridge runs a standalone loopback HTTP server (`src/proxy/server.js`) on `127.0.0.1:3456` (configurable via `config/bridge-config.json` or `--proxy-port`) with zero third-party npm dependencies. Incoming client traffic from Claude Desktop, Claude Code CLI, or OpenAI SDKs terminates at `createProxyApp()`, resolves live Kiro routing via `resolveEffectiveModel()`, and dispatches to either:

1. **Native Kiro Production Pipeline**: `src/kiro/auth.js` -> `src/kiro/runtime.js` (AWS Q Developer HTTPS + binary EventStream frame decoder).
2. **Isolated Judge Evaluation Mode (`--demo`)**: `src/kiro/demo-mode.js` (`generateDemoStream()`) producing realistic multi-protocol SSE or synchronous completions with zero external network traffic.

---

## 2. Supported Protocol Endpoints

| HTTP Endpoint | Client Ecosystem | Capabilities |
| :--- | :--- | :--- |
| `POST /v1/messages` | Claude Code CLI, Claude Desktop, Anthropic SDK | System prompts, multi-turn tool calls, `thinking` / reasoning effort injection (`parseModelEffortSchema`), SSE & JSON output. |
| `POST /v1/messages/count_tokens` | Claude Code CLI pre-flight estimators | Fast deterministic token estimation for prompt sizing without invoking upstream inference. |
| `POST /v1/chat/completions` | OpenAI Python/Node SDKs, Cursor/Continue/Cline | Translates OpenAI chat messages and `stream: true` deltas from Kiro response streams. |
| `POST /v1/responses` | OpenAI Responses API clients | Accepts OpenAI Responses payloads and streams unified assistant completions. |
| `GET /v1/models` | SDK model discovery dropdowns | Emits merged native + cloud catalog sorted strictly A–Z by display name. |
| `GET /` | Health probe | Returns `{ name, version: "4.1.0", status }` for readiness checks. |

---

## 3. Live-Aware Routing & Graceful Rotation (`src/proxy/model-router.js`)

Cloud AI control planes frequently rotate active model tiers between free, Pro, and regional accounts. Instead of failing with upstream `400 Bad Request` or `404 Model Not Found`, `resolveEffectiveModel(requestedModel, liveCatalog)` operates in two passes:

1. **Canonical Static Normalization (`resolveStaticTarget`)**:
   - Normalizes exact native Kiro model IDs (`gpt-5.6-sol`, `deepseek-3.2`, `qwen3-coder-next`, `glm-5`, `minimax-m2.5`, `minimax-m2.1`).
   - Maps compliant Claude Desktop gateway aliases (`claude-kiro-v32`, `claude-kiro-coder`, `claude-kiro-general5`, `claude-kiro-m25`, `claude-kiro-m21`, etc.) and Claude 5.5 / 4.5 series (`claude-opus-5.5`, `claude-sonnet-5.5`, `claude-haiku-5.5`) back to canonical Kiro wire targets.
2. **Control-Plane Liveness Check**:
   - When `liveCatalog.isLive` is `true`, verifies whether the requested ID or static wire target exists in `liveCatalog.liveCloudIds`.
   - If rotated out of the user's current Kiro tier, fast-tier targets (`gpt-5.6-luna`, `*haiku*`) smoothly fall back through `['gpt-5.6-luna', 'qwen3-coder-next', 'minimax-m2.1', liveCatalog.defaultModelId, ...]` while flagship targets fall back through `['gpt-5.6-sol', 'gpt-5.6-terra', liveCatalog.defaultModelId, 'deepseek-3.2', 'glm-5', ...]`.
   - Meanwhile, `resolveCatalogModelMeta()` preserves the client's requested identity and reasoning effort metadata (such as `Claude Haiku 5.5` or `Claude Opus 5.5` schemas) so UI diagnostics and effort bounds stay consistent.

---

## 4. Native Auth & Effort Schema Normalization (`src/kiro/auth.js`, `src/kiro/catalog.js`)

- **OAuth & Social Refresh**: `getAccessToken()` inspects `~/.aws/sso/cache/kiro-auth-token.json`, checks expiration with safety margin via `isTokenExpired()`, and refreshes AWS SSO OIDC or Social credentials automatically before dispatching inference. Raw tokens are never exposed in `/api/status` or `scripts/kiro-diag.js`.
- **Effort Schema Extraction**: `parseModelEffortSchema()` extracts `reasoning.effort` or `output_config.effort` enums (`none`, `low`, `medium`, `high`, `xhigh`, `max`) and binds user-selected per-model defaults persisted in `src/proxy/settings-manager.js`.
- **Alphabetical Ordering**: `getNormalizedModelList()` merges `KIRO_NATIVE_CLAUDE_MODELS` with upstream or fallback cloud entries and sorts cleanly using `localeCompare(..., { sensitivity: 'base' })`.
