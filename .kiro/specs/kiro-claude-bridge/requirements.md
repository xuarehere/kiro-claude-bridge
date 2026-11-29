# Requirements Specification — Kiro-Claude-Bridge (v4.1.0)

This specification follows the **EARS (Easy Approach to Requirements Syntax)** standard and defines the core functional, portability, security, and accessibility requirements for **Kiro-Claude-Bridge**.

---

## Requirement 1: Zero-Dependency Standalone Bridge Engine
- **WHEN** a user clones or downloads the release bundle onto a machine with Node.js >= 20, **THE** system **SHALL** run the HTTP API gateway (`server.js`), web dashboard (`web-server.js`), Kiro auth/catalog runtime (`src/kiro/*`), and CLI utilities without installing third-party npm packages (`"dependencies": {}`) or fetching external Web UI CDNs.
- **WHEN** starting on Windows or POSIX platforms, **THE** launcher scripts (`start-web.bat`, `stop-all.bat`, `restore-original.bat`) **SHALL** execute from arbitrary working directories using pure ASCII + CRLF line endings and UTF-8 console code page (`chcp 65001`).

## Requirement 2: Live-Aware Dynamic Catalog & Alphabetical Ordering
- **WHEN** `/api/models` or `getNormalizedModelList()` runs, **THE** system **SHALL** combine Kiro's native Claude models (including `Claude Haiku 5.5`, `Claude Opus 5.5`, and `Claude Sonnet 5.5`) with the active Kiro cloud catalog, preserve server-provided `effortLevels` schemas, and return models sorted strictly A–Z by display name (`localeCompare(..., { sensitivity: 'base' })`).
- **IF** Kiro's upstream control plane is temporarily unreachable or returns a reduced tier list, **THEN** the catalog module **SHALL** seamlessly fall back to cached / built-in model metadata rather than crashing.

## Requirement 3: Multi-Protocol Proxy Gateway & Live-Aware Routing
- **WHEN** a client sends requests to `/v1/messages`, `/v1/messages/count_tokens`, `/v1/chat/completions`, `/v1/responses`, or `/v1/models`, **THE** proxy (`src/proxy/server.js`) **SHALL** accept Anthropic, OpenAI Chat Completions, and OpenAI Responses payloads, invoke `resolveEffectiveModel()` against the live catalog, and emit SSE streaming or synchronous JSON responses cleanly.
- **WHEN** a user selects a model rotated out of Kiro's active control plane, **THE** router (`src/proxy/model-router.js`) **SHALL** remap flagship or fast-tier models onto active wire targets while preserving original display/effort metadata via `resolveCatalogModelMeta()`.

## Requirement 4: Reversible Claude Adapters & Zero OS Auto-Start
- **WHEN** syncing models to Claude Desktop (`syncClaudeDesktopModels()`), **THE** adapter **SHALL** rewrite non-Anthropic identifiers using `COMPLIANT_NAME_MAP` (`claude-kiro-*`) to bypass Claude Desktop's `cEt` filter regex while preserving automatic `.backups/` snapshots and enabling one-click full restoration (`npm run restore`).
- **THE** system **SHALL NEVER** create Windows Startup shortcuts, Registry `Run` entries, `launchd` agents, or `systemd` user units for auto-start (`autoStartEnabled === false`).

## Requirement 5: English-Default Bilingual UI & Localized Desktop Sync
- **WHEN** the Web Dashboard opens without an explicit override, **THE** UI **SHALL** render in **English (`en`)** from `src/web/static/i18n/en.json` and append localized Claude Desktop tags (` ★Default`, ` ⚡Cached`) when syncing in English.
- **WHEN** the user clicks the top-bar `EN` / `中文` switcher (`#btn-lang-toggle`) or loads `?lang=zh-CN`, **THE** UI **SHALL** translate all visible labels, modals, status cards, and toasts dynamically from `zh-CN.json` with strict i18n key and placeholder parity.

## Requirement 6: Dual-Theme High-Contrast UI & Interactive Controls
- **WHEN** rendered in desktop (`1280px`) or mobile (`390px`) viewports under either dark (`:root`) or light (`prefers-color-scheme: light`) themes, **THE** dashboard **SHALL** maintain zero horizontal overflow (`scrollWidth <= innerWidth`) and WCAG >= 4.5 contrast across primary headings, stat values, model cards, section titles, and status banners.
- **WHEN** the user inspects a model or configures reasoning effort, **THE** UI **SHALL** expose an explicit effort modal (`#effort-modal`) persisted per model in `settings-manager.js` and an inline API Playground (`/api/playground/chat`).

## Requirement 7: Zero-Login Judge & Demo Evaluation Mode
- **WHEN** launched with `--demo`, `KIRO_DEMO_MODE=1`, or `npm run demo`, **THE** system **SHALL** enable synthetic sandbox authentication, serve the full 20-model A–Z catalog without contacting remote Kiro endpoints, generate realistic streaming/non-streaming demo completions across Anthropic/OpenAI routes, and refuse mutating host `~/.claude.json` or Claude Desktop files.

## Requirement 8: Security Hygiene & Reproducible Release Artifacts
- **THE** proxy and web servers **SHALL** bind strictly to loopback (`127.0.0.1`), redact token values from `/api/status` and diagnostic logs, exclude local backups/configs/real user paths from git history, and publish reproducible release archives accompanied by `SHA256SUMS.txt`.
