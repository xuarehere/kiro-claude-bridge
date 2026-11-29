# 03. Zero-Dependency Architecture, Accessibility & Operations

[← Desktop Bypass & Adapters](02_desktop_bypass_and_adapters.md) | [Kiro 2026 Contest Guide →](kiro_en.md)

---

## 1. Zero-Dependency Engineering Model

`Kiro-Claude-Bridge` carries **`"dependencies": {}`** in [package.json](../package.json). Every subsystem runs directly on Node.js `>= 20` standard library modules:

- **HTTP Routing (`src/utils/http-app.js`)**: Lightweight Express-compatible micro-router supporting route params, JSON body parsing, static asset streaming, and clean server lifecycle shutdown.
- **Persistence (`src/config/runtime-config.js`, `src/proxy/settings-manager.js`)**: Atomic JSON read/write for port overrides (`proxyPort`, `webPort`) and per-model reasoning effort levels.
- **Test Runner (`scripts/run-tests.js`)**: Built-in `node --test` execution across `tests/*.test.js` with zero third-party test frameworks.

---

## 2. English-Default Bilingual UI & WCAG Contrast

The Web Dashboard (`src/web/web-server.js` + `src/web/static/`) avoids external CDNs and frameworks:

- **Live Client i18n (`src/web/static/i18n/en.json` & `zh-CN.json`)**:
  - Defaults to **English (`en`)** on first load, or respects `?lang=zh-CN` / `localStorage`.
  - Top-bar button (`#btn-lang-toggle`) switches seamlessly between **`EN`** and **`中文`** in real time without page reloads, updating subtitles, metrics cards, model badges, Reasoning Effort modal (`#effort-modal`), Playground prompts, and toasts.
  - Strict key and `{placeholder}` parameter parity is enforced automatically by unit tests (`tests/i18n-and-demo.test.js`) and release verification (`check_release_versions.py`).
- **Dual-Theme Accessible CSS (`src/web/static/style.css`)**:
  - Provides both a dark slate baseline (`:root`) and an accessible daylight theme (`@media (prefers-color-scheme: light)`) targeting WCAG `>= 4.5` foreground contrast.
  - Enforces `max-width: 100%; overflow-x: hidden;` and responsive breakpoints tested across `1280px` desktop and `390px` mobile viewports.

---

## 3. Port Conflict Recovery, Windows Batch Hygiene & Zero Auto-Start

- **Graceful Port Recovery (`src/proxy/port-manager.js`)**: Before binding `3456` or `3457`, probes port occupancy and surfaces one-click cleanup or auto-port switching inside `#port-conflict-banner` directly in the Web UI.
- **Pure 7-Bit ASCII + CRLF Batch Scripts (`scripts/*.bat`)**: Non-UTF8 Windows locales fail when UTF-8 text or Chinese characters appear inside `.bat` scripts. Every launcher begins with `@echo off`, sets `chcp 65001 >nul`, resolves `%~dp0\..`, and stays strictly 7-bit ASCII with Windows `CRLF` endings.
- **Strict Zero Auto-Start Guarantee**: The codebase never installs Windows Startup shortcuts, Registry `Run` keys, macOS `launchd` plists, or Linux `systemd` units (`autoStartEnabled === false` checked in `/api/status` and `scripts/verify-full.js`).
- **Reproducible Packaging (`scripts/package-release.js`)**: Builds clean source archives and Windows portable ZIP bundles alongside verified `SHA256SUMS.txt`.
