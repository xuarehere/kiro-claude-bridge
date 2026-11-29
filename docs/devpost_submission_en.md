# Devpost Submission Copy — Kiro 2026 Hackathon

This file provides ready-to-paste English copy for every Devpost form field, plus the pre-submission portal verification checklist.

---

## Project Title
`Kiro-Claude-Bridge`

## Elevator Pitch (<= 60 characters)
`Zero-dependency local bridge from Kiro IDE to Claude & OpenAI`

## Built With (Tags)
`kiro`, `nodejs`, `anthropic`, `claude-code`, `claude-desktop`, `openai-compatible`, `zero-dependency`, `aws-q`, `eventstream`, `javascript`

## Try It Out / Links
- **GitHub Repository**: `https://github.com/xuarehere/kiro-claude-bridge`
- **v4.1.0 Release & SHA256SUMS**: `https://github.com/xuarehere/kiro-claude-bridge/releases/tag/v4.1.0`
- **60-Second Zero-Login Judge Guide**: `https://github.com/xuarehere/kiro-claude-bridge/blob/main/docs/kiro_en.md`
- **Recorded Walkthrough Video (YouTube)**: `https://youtu.be/bk3r2uZPXOc`

---

## Project Story

### Inspiration
Developers using **Kiro IDE** get generous access to flagship models including the **Claude 5.5 family (Claude Opus 5.5, Claude Sonnet 5.5, Claude Haiku 5.5)** plus cloud models like DeepSeek 3.2, Qwen3 Coder Next, GLM-5, MiniMax M2.5, Grok 4.7, and Kimi K3. Yet using those same Kiro credentials seamlessly inside **Claude Code CLI**, **Claude Desktop**, or **OpenAI SDK tools** previously meant fragile third-party wrapper binaries, hardcoded model lists that broke whenever Kiro rotated tiers, and Claude Desktop's `cEt` filter hiding non-Anthropic model IDs.

We wanted a **zero-dependency, plug-and-play native Node.js bridge** that works in seconds after `git clone` (no `npm install`, no background OS auto-start, no credential leaks) and comes with full `.kiro/` spec-driven engineering so judges can evaluate everything locally in `--demo` mode in under 60 seconds.

### What It Does
- **Zero-Dependency Multi-Protocol Gateway (`127.0.0.1:3456`)**: Accepts Anthropic `/v1/messages` & `/v1/messages/count_tokens`, OpenAI `/v1/chat/completions`, `/v1/responses`, and `/v1/models` natively on Node.js `>= 20`.
- **Native Kiro Auth & AWS Q Binary EventStream Parser**: Directly reads and refreshes local Kiro OAuth / Social tokens and decodes AWS Q EventStream frames without relying on external proxy binaries.
- **Claude Desktop `cEt` Bypass & Reversible Backups**: Maps non-Anthropic IDs onto compliant `claude-kiro-*` gateway names (`COMPLIANT_NAME_MAP`) with automatic `.backups/` snapshots and one-click `npm run restore`.
- **Live-Aware Catalog & Strictly A–Z Sorting**: Merges Kiro's live control plane with native Claude 5.5 models, sorts strictly A–Z, and smoothly routes rotated models onto active equivalents while preserving per-model reasoning effort schemas.
- **English-Default Bilingual Web Dashboard (`127.0.0.1:3457`)**: Offline zero-CDN dashboard with real-time **`EN` / `中文`** toggle, WCAG-verified dark & light themes, interactive **API Playground**, Reasoning Effort modal, port conflict recovery, and **zero-login `--demo` evaluation mode**.

### How We Built It (and How Kiro Powered Development)
We built Kiro-Claude-Bridge using **Kiro's spec-driven workflow**:
- **`.kiro/specs/kiro-claude-bridge/`**: Authored formal EARS requirements (`requirements.md`), correctness properties `Property 1`–`Property 8` (`design.md`), and phased implementation traceability (`tasks.md`).
- **`.kiro/steering/`**: Captured architectural invariants — zero third-party npm packages, strict `127.0.0.1` loopback binding, pure 7-bit ASCII/CRLF Windows batch launchers, zero OS auto-start, and synced `en.json` / `zh-CN.json` i18n keys.
- **`.kiro/hooks/` & `.kiro/agents/`**: Added pre-commit batch-encoding checks, live `npm test` hooks, a strictly read-only `bridge-diagnostics` agent (`scripts/kiro-diag.js`), and a `kiro-power/power.json` manifest.
- **Sandbox Judge Mode (`src/kiro/demo-mode.js`)**: Engineered an isolated `--demo` flag (`npm run demo`) so reviewers without AWS/Kiro accounts can test all 20 models, bilingual switching, effort modals, and Anthropic/OpenAI API calls without touching host files.

### Challenges We Ran Into
1. **Defeating Claude Desktop's Client-Side `cEt` Regex Filter**: Non-Anthropic IDs were stripped before requests ever reached `127.0.0.1`. Creating bidirectional `COMPLIANT_NAME_MAP` aliases starting with `claude-kiro-*` cleanly unlocked every Kiro cloud model.
2. **Dynamic Kiro Control-Plane Rotation**: Accounts across free/Pro tiers expose different `liveCloudIds`. `resolveEffectiveModel()` paired with `resolveCatalogModelMeta()` adapts routing dynamically while preserving expected effort capabilities.
3. **Windows GBK Batch Mangling & EADDRINUSE**: Double-clicking `.bat` scripts on Chinese/non-UTF8 Windows locales mangled UTF-8 text and launched duplicate listeners from arbitrary working directories. Enforcing pure 7-bit ASCII/CRLF `.bat` wrappers + smart port takeover UX eliminated both issues.

### Accomplishments That We're Proud Of
- **Zero external runtime dependencies** (`"dependencies": {}`) and **zero external web UI CDNs**.
- **Full automated regression suite (`npm test`)** verifying catalog sorting, `cEt` regex bypass, dynamic tier fallback, effort persistence, loopback protocol routes, EN/`zh-CN` i18n parity, and demo sandbox isolation.
- **Accessible EN/zh-CN UI** verified across `1280px` desktop & `390px` mobile in both dark and light themes with zero horizontal overflow.

### What We Learned
Reproducibility and reversibility turn a personal CLI hack into trustworthy developer infrastructure: atomic backups, explicit demo sandboxes for reviewers, pure loopback defaults, and cross-platform CI verification (`Linux`, `macOS`, `Windows` × Node `20/22/24`) matter just as much as protocol translation.

### What's Next for Kiro-Claude-Bridge
- Expanded tool-calling telemetry inspection in the Live Proxy Logs panel.
- One-click export of OpenAI/Anthropic SDK config snippets per selected model.
- Homebrew / Chocolatey formula options wrapping the portable zero-dependency archive.

---

## Pre-Submission Human-in-the-Loop Checklist
1. [x] Upload `docs/demos/videos/demo_walkthrough_en.mp4` to YouTube (`https://youtu.be/bk3r2uZPXOc`).
2. [ ] Open the Devpost Hackathon submission URL in a signed-in browser (**Create a brand-new project — never overwrite existing submissions such as DockerCraft**), fill form fields from this file, attach `docs/dashboard_preview_en.png`, `docs/demos/images/playground_and_logs_en.png`, and `architecture_en.png`, paste `https://youtu.be/bk3r2uZPXOc`, inspect the **Publish / Submit** preview screen, and click **Submit Project**.
