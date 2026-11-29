# AGENTS.md — Contributor & AI Coding Agent Guardrails

Welcome to **Kiro-Claude-Bridge**. Any automated coding assistant or contributor working in this repository MUST follow these engineering guardrails:

## 1. Zero-Dependency & Zero-CDN Contract
- Keep `"dependencies": {}` in [package.json](package.json). All HTTP servers, EventStream parsers, config persistence, and unit tests run purely on Node.js `>= 20` built-in APIs (`node:http`, `node:crypto`, `node:test`, `node:fs`, `node:path`).
- Keep `src/web/static/` 100% offline. Never introduce Tailwind CDN, Google Fonts CDN, external icon scripts, or external telemetry pixels.

## 2. Security, Loopback & Secret Hygiene
- Bind proxy (`3456`) and dashboard (`3457`) servers exclusively to `127.0.0.1` unless explicitly overridden locally for testing.
- NEVER print raw OAuth tokens, refresh tokens, API keys, or personal home directory paths (`~/.aws/sso/cache/kiro-auth-token.json`) into logs, `/api/*` JSON responses, docs, screenshots, or tests.
- NEVER write Windows Startup shortcuts, Registry auto-start keys, macOS `launchd` agents, or Linux `systemd` auto-start services (`autoStartEnabled === false`).

## 3. Bilingual & Accessibility Rules
- Default UI, API error copy, Claude Desktop sync suffixes (` ★Default`, ` ⚡Cached`), and docs MUST be **English (`en`)**.
- Whenever adding or modifying any UI string under `src/web/static/`, update BOTH [en.json](src/web/static/i18n/en.json) and [zh-CN.json](src/web/static/i18n/zh-CN.json) with identical key sets and `{placeholder}` variables.
- Maintain WCAG `>= 4.5` contrast in both dark (`:root`) and light (`@media (prefers-color-scheme: light)`) themes with zero horizontal overflow at `1280px` and `390px`.

## 4. Windows Batch Script Discipline
- Keep `scripts/start-web.bat`, `scripts/stop-all.bat`, and `scripts/restore-original.bat` **pure 7-bit ASCII with `CRLF` line endings** (`chcp 65001 >nul`, `cd /d "%~dp0\.."`). Non-ASCII characters trigger syntax errors in non-UTF8 Windows `cmd.exe` locales.

## 5. Kiro Specs & Verification Before Commit
- Consult [.kiro/specs/kiro-claude-bridge/design.md](.kiro/specs/kiro-claude-bridge/design.md) and [.kiro/steering/tech.md](.kiro/steering/tech.md) before modifying routing or adapters.
- Always verify changes with:
  ```bash
  npm test
  node scripts/kiro-diag.js status --demo
  ```
