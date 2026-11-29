# Implementation Tasks — Kiro-Claude-Bridge

## Phase 1: Core Standalone Bridge & Live Routing (Completed in v4.0.0)
- [x] Replace external `@colin3191/kiro-proxy` dependency with native AWS SSO/Social auth (`src/kiro/auth.js`) and AWS Q EventStream runtime (`src/kiro/runtime.js`). *(Req 1, Req 2)*
- [x] Implement live-aware model catalog & A–Z alphabetical sort including `Claude Opus 5.5`, `Claude Sonnet 5.5`, `Claude Haiku 5.5` (`src/kiro/catalog.js`). *(Req 2, Property 2)*
- [x] Implement `COMPLIANT_NAME_MAP` & dynamic fallback routing (`src/proxy/model-router.js`). *(Req 3, req 4, Property 1, Property 3)*
- [x] Implement zero-CDN Web Dashboard, Effort Modal, API Playground, Port Conflict Recovery, and pure ASCII/CRLF batch launchers (`src/web/*`, `scripts/*.bat`). *(Req 1, Req 4, Req 6, Property 5, Property 6)*

## Phase 2: Kiro 2026 Contest Overlay & Zero-Login Evaluation (v4.1.0)
- [x] Implement isolated zero-login `--demo` mode (`src/kiro/demo-mode.js`) wired across auth, catalog, runtime, CLI flags, and read-only web adapter guards. *(Req 7, Property 8)*
- [x] Author `.kiro/` contest harness (`.kiro/specs/`, `.kiro/steering/`, `.kiro/hooks/`, read-only `.kiro/agents/bridge-diagnostics.md`, `kiro-power/power.json`, `scripts/kiro-diag.js`, `docs/kiro_en.md`, `docs/kiro.md`). *(Req 7, Req 8)*

## Phase 3: English-Default OSS Polish, Contrast Audit & Release Packaging (v4.1.0)
- [x] Switch Web UI and API responses to English default with explicit top-bar `EN` / `中文` toggle backed by synchronized `en.json` / `zh-CN.json`. *(Req 5, Property 7)*
- [x] Default `syncClaudeDesktopModels()` labels to English (` ★Default`, ` ⚡Cached`) while preserving Chinese suffix support. *(Req 4, Req 5)*
- [x] Upgrade CSS with accessible dark & light (`prefers-color-scheme: light`) palettes (`WCAG >= 4.5`) and responsive mobile layout (`390px` zero overflow). *(Req 6)*
- [x] Add automated regression tests (`tests/i18n-and-demo.test.js`), `AGENTS.md`, `docs/` architecture SVGs, whitepapers, Playwright+FFmpeg walkthrough demo, `README.zh-CN.md`, and `SHA256SUMS.txt`. *(Req 5, Req 8, Property 7, Property 8)*
