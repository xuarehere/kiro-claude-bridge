# Changelog

## [4.1.0] - 2026-11-29
### Added
- **Zero-Login Judge & Demo Evaluation Mode (`--demo` / `npm run demo`)**: Added `src/kiro/demo-mode.js` and read-only host guards across Web/Adapter routes so reviewers can evaluate the full 20-model A–Z catalog, Reasoning Effort modal, API Playground, and Anthropic/OpenAI streaming endpoints offline without AWS/Kiro credentials or touching `~/.claude.json`.
- **English-Default Bilingual UI & Live Switcher (`EN` / `中文`)**: Converted Web UI, API responses, and Claude Desktop synced labels (` ★Default`, ` ⚡Cached`) to **English default** (`src/web/static/i18n/en.json`), backed by live header toggle `#btn-lang-toggle` switching dynamically to synchronized `zh-CN.json`.
- **Accessible Dark & Light UI Theme**: Upgraded `src/web/static/style.css` with high-contrast dark (`:root`) and light (`@media (prefers-color-scheme: light)`) palettes and responsive zero-overflow mobile framing (`1280px` & `390px`).
- **Kiro 2026 Contest Overlay & Diagnostics**: Added `.kiro/specs/kiro-claude-bridge/` (`requirements.md`, `design.md`, `tasks.md`), `.kiro/steering/`, `.kiro/hooks/`, read-only `.kiro/agents/bridge-diagnostics.md`, `kiro-power/power.json`, `scripts/kiro-diag.js`, `AGENTS.md`, and `docs/kiro_en.md` / `docs/kiro.md`.
- **Architecture Diagrams, Whitepapers & Walkthrough Demo Media**: Added `scripts/generate-arch-svg.mjs`, EN/zh-CN architecture SVGs, technical whitepapers (`docs/01`–`03`), Devpost copy (`docs/devpost_submission_en.md`), interactive demo screenshots, and a `1280x720 H.264` recorded video (`docs/demos/videos/demo_walkthrough_en.mp4`).
- **Standardized `README.zh-CN.md` & `SHA256SUMS.txt`**: Aligned GitHub locale conventions (`README.md` <-> `README.zh-CN.md`) and updated `scripts/package-release.js` + `.github/workflows/ci-release.yml` to build reproducible `.zip` + `.tar.gz` bundles and upload `SHA256SUMS.txt`.

## [4.0.0] - 2026-11-25
### Added
- **Zero-Dependency Plug-and-Play Engine**: Replaced `express` and `undici` with a lightweight native `node:http` router (`src/utils/http-app.js`), Node `node:sqlite` for CC Switch integration, and fully offline CSS/SVG Web UI assets (`icons.js` + `style.css`). Runs from source ZIP with zero `npm install` or internet CDN dependencies.
- **Pre-Packaged Portable Release Bundler (`npm run pack`)**: Generates both minimal source bundles and Windows self-contained portable ZIPs (`runtime/node.exe` auto-detection).
- **Full OpenAI & Anthropic Protocol Parity**: Added `POST /v1/messages/count_tokens`, `POST /v1/chat/completions`, and `POST /v1/responses`, completely eliminating any dependency on `@colin3191/kiro-proxy`.
- **Port Conflict Diagnostics & One-Click Takeover**: Added `src/proxy/port-manager.js`, HTTP `409` diagnostics, Web UI conflict banner with one-click port takeover / legacy autostart cleanup / port switching (`3458`), and `--takeover` CLI flag.
- **Root-Level One-Click Launchers**: Added root `start-web.bat`, `stop.bat`, `restore.bat`, `start.sh`, `stop.sh`.
- **Test Suite & OSS Docs**: Added `node --test` unit/integration tests (`tests/`), `LICENSE`, `.gitignore`, `CONTRIBUTING.md`, `.github/workflows/ci-release.yml`, and bilingual `README.md` / `README_zh.md`.

### Fixed
- Fixed Windows `cmd.exe` LF-only + UTF-8 corruption in `scripts/*.bat` (`'o-Claude-Bridge'`, `'姩'`, `Cannot find module '...\scripts\src\index.js'`).
- Fixed silent HTTP 500 toast bug when clicking Start/Stop Proxy in the Web Dashboard.
- Fixed `modelMeta` lookup in `/v1/messages` so custom Effort values for `Claude Opus 5.5` / `Claude Haiku 5.5` are not shadowed by fallback wire model IDs.
- Added `serverInstance.closeAllConnections()` and `AbortController` upstream cancellation.
- Strict Zero Auto-Start policy enforced across all scripts and UI.

## [3.0.0] - 2026-11-23
- Completed genuine Claude 5.5 trio (`Claude Opus 5.5`, `Claude Sonnet 5.5`, `Claude Haiku 5.5`) reaching 20 authentic models.
- Enforced strict A-Z alphabetical sorting across UI, API, and Claude Desktop config.
- Added live Kiro catalog refresh (`POST /api/models/refresh`) and schema-driven Effort/Thinking configuration.
