# Repository Structure Steering — Kiro-Claude-Bridge

- `src/index.js`: Unified launcher CLI (`--open`, `--demo`, `--lang`, `--proxy-port`, `--web-port`), singleton PID guard, startup orchestration.
- `src/kiro/`: Native Kiro integration layer (`auth.js`, `catalog.js`, `runtime.js`, `demo-mode.js`).
- `src/proxy/`: Multi-protocol API gateway (`server.js`), live-aware router (`model-router.js`), effort settings store (`settings-manager.js`), port & startup checks (`port-manager.js`).
- `src/web/`: Loopback Web Dashboard API (`web-server.js`) and offline zero-CDN assets (`src/web/static/`, including `i18n/en.json` and `i18n/zh-CN.json`).
- `src/adapters/`: Reversible host client integrations (`claude-desktop.js`, `claude-code.js`, `cc-switch.js`, `backup-manager.js`).
- `src/utils/` & `src/config/`: Zero-dependency HTTP router (`http-app.js`) and persistent port settings (`runtime-config.js`).
- `scripts/`: Standalone utilities (`run-tests.js`, `verify-full.js`, `kiro-diag.js`, `package-release.js`, `stop.js`, `restore.js`, `create-shortcuts.js`, `generate-arch-svg.mjs`, `*.bat`).
- `tests/`: Automated `node --test` suites (`catalog`, `model-router`, `settings-manager`, `proxy-server`, `i18n-and-demo`).
- `docs/`: Technical architecture whitepapers (`01`–`03`), Kiro 2026 contest guides (`kiro_en.md`, `kiro.md`), Devpost pack (`devpost_submission_en.md`), and demo assets (`docs/demos/`).
- `.kiro/` & `kiro-power/`: Kiro IDE specs, steering docs, hooks, read-only diagnostics agent, and Kiro Power manifest.
