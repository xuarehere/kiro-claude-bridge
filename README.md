<div align="center">

# Kiro-Claude-Bridge

**Zero-Dependency, Plug-and-Play Gateway & Offline Bilingual Control Plane bridging Kiro IDE Models to Claude Desktop, Claude Code CLI, and OpenAI Clients**

[![CI](https://github.com/xuarehere/kiro-claude-bridge/actions/workflows/ci-release.yml/badge.svg)](https://github.com/xuarehere/kiro-claude-bridge/actions/workflows/ci-release.yml)
[![Release v4.1.0](https://img.shields.io/badge/Release-v4.1.0-0ea5e9.svg)](https://github.com/xuarehere/kiro-claude-bridge/releases/tag/v4.1.0)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0%20NPM%20Packages-success.svg)](#plug-and-play-architecture)
[![Auto Start](https://img.shields.io/badge/Auto--Start-Strictly%20Prohibited-critical.svg)](#zero-auto-start--zero-pollution-rollback)
[![Models](https://img.shields.io/badge/Models-Dynamic%20Live%20Catalog%20(A--Z)-purple.svg)](#dynamic-model-matrix-a-z)
[![Protocols](https://img.shields.io/badge/Protocols-Anthropic%20%2B%20OpenAI-0ea5e9.svg)](#api-compatibility-endpoints)

[English](README.md) · [简体中文](README.zh-CN.md) · [Kiro 2026 Judge Guide](docs/kiro_en.md) · [Tech Docs](docs/README.md) · [Demos](docs/demos/README.md) · [Changelog](CHANGELOG.md)

</div>

---

## Table of Contents

- [Overview](#overview)
- [60-Second Judge & Demo Evaluation (Zero Login)](#60-second-judge--demo-evaluation-zero-login)
- [Comparison with Legacy Tools](#comparison-with-legacy-tools)
- [Quick Start](#quick-start)
- [Client Integration & Code Examples](#client-integration--code-examples)
- [Plug-and-Play Architecture](#plug-and-play-architecture)
- [Dynamic Model Matrix (A-Z)](#dynamic-model-matrix-a-z)
- [API Compatibility Endpoints](#api-compatibility-endpoints)
- [Configuration & Environment Variables](#configuration--environment-variables)
- [Zero Auto-Start & Zero-Pollution Rollback](#zero-auto-start--zero-pollution-rollback)
- [Verify Release Checksums (`SHA256SUMS.txt`)](#verify-release-checksums-sha256sumstxt)
- [Project Structure](#project-structure)
- [Troubleshooting & FAQ](#troubleshooting--faq)
- [Contributing & Security](#contributing--security)

---

## Overview

**Kiro-Claude-Bridge (`v4.1.0`)** is a standalone, zero-dependency local reverse proxy and offline bilingual dashboard that mirrors **Kiro IDE's live available models (strictly sorted A–Z)**—including the complete **Claude 5.5 Trio** (`Claude Opus 5.5`, `Claude Sonnet 5.5`, `Claude Haiku 5.5`), **DeepSeek v3.2**, **Qwen3 Coder Next**, **GLM 5**, **MiniMax M2.5 / M2.1**, **Grok 4.7**, and **Kimi K3**—directly into **Claude Desktop**, **Claude Code CLI**, and any OpenAI-compatible SDK client.

- **Zero npm dependencies** (`"dependencies": {}`): runs directly from cloned source or unpacked ZIP on Node.js `>= 20` without `npm install`.
- **Zero external Web CDNs**: offline assets with an accessible **English-default Web UI** and live **`EN` / `中文`** header toggle.
- **Strictly zero OS auto-start**: launches only when invoked and cleans up cleanly on exit.
- **Reproducible spec-driven engineering**: full `.kiro/` specs, steering docs, IDE hooks, read-only diagnostics agent, and zero-login `--demo` mode ([docs/kiro_en.md](docs/kiro_en.md)).

![Kiro-Claude-Bridge v4.1.0 English Control Dashboard](docs/dashboard_preview_en.png)

---

## 60-Second Judge & Demo Evaluation (Zero Login)

Want to evaluate every API route, A–Z model card, Reasoning Effort modal, and bilingual toggle **without an AWS/Kiro account and without altering host Claude config files**?

```bash
git clone https://github.com/xuarehere/kiro-claude-bridge.git
cd kiro-claude-bridge

# Launch Proxy (:3456) + Bilingual Web UI (:3457) in isolated Demo Sandbox
npm run demo
# Or headless without auto-opening browser:
node src/index.js --demo
```

- Visit **`http://127.0.0.1:3457`** to explore the full **20-model A–Z matrix**, click any **Reasoning** pill to configure per-model effort schemas, run **Interactive API Playground** chat tests, and switch live between **`EN`** and **`中文`**.
- Host files (`~/.claude.json`, Claude Desktop config) remain **strictly read-only** in Demo Mode.
- See the full judge guide ([docs/kiro_en.md](docs/kiro_en.md)), recorded H.264 walkthrough ([docs/demos/README.md](docs/demos/README.md)), and **YouTube Walkthrough**: https://youtu.be/bk3r2uZPXOc.

---

## Comparison with Legacy Tools

| Capability | Legacy Proxy Setup | Kiro-Claude-Bridge v4.1.0 |
| :--- | :--- | :--- |
| **Runtime Dependencies** | Global npm + `@colin3191/kiro-proxy` + Express + Python | **0 npm dependencies** (pure Node.js built-ins + offline CSS/SVG UI) |
| **Distribution & Launch** | Global CLI install & manual config hacking | **Source ZIP/TGZ runs without `npm install`**; **Portable ZIP bundles `node.exe`** |
| **UI Language & Theme** | Hardcoded single-language UI | **English default** + live **`EN` / `中文`** toggle & accessible dark/light themes |
| **OS Auto-Start Policy** | Injects Windows `Startup` `.lnk` & hidden `.vbs` | **Strictly Zero Auto-Start** (on-demand launch, clean stop) |
| **Claude Desktop Dropdown** | Drops non-Anthropic models down to ~3 items (`cEt` filter) | **All active models shown strictly A–Z** via `COMPLIANT_NAME_MAP` (`cEt` bypass) |
| **Claude 5.5 Coverage** | Incomplete (`claude-opus-5.5` only or fabricated names) | **Authentic Trio**: Opus 5.5 (1M), Sonnet 5.5 (1M), Haiku 5.5 (200K) |
| **Kiro Live Catalog Sync** | Static list breaks when Kiro rotates account tiers | **`resolveEffectiveModel()` live-catalog routing** + **Live Fetch from Kiro** |
| **Effort / Thinking Control** | Hardcoded or throws `additionalModelRequestFields` errors | **Schema-bound per model** (`config/model-settings.json`) + wire validation |
| **Port Conflict Handling** | Fails silently with `EADDRINUSE` | **Live PID diagnostics, HTTP 409 details, one-click takeover or port switch** |
| **Rollback & Demo Safety** | Manual JSON / SQLite editing | **Atomic `.backups/` rollback** + **isolated `--demo` sandbox** |

---

## Quick Start

> **Prerequisite for live usage**: Install and sign in once via [Kiro IDE](https://kiro.dev/) so your local SSO cache exists at `~/.aws/sso/cache/kiro-auth-token.json`. *(No login needed for `npm run demo`!)*

### Option A: From GitHub Source (Zero `npm install` Required)
Requires **Node.js `>= 20.0.0`** (Node 22.5+ enables native `node:sqlite` for zero-Python CC Switch sync).
1. Download & extract [kiro-claude-bridge-source-v4.1.0.zip](https://github.com/xuarehere/kiro-claude-bridge/releases/download/v4.1.0/kiro-claude-bridge-source-v4.1.0.zip) (or `git clone https://github.com/xuarehere/kiro-claude-bridge.git`).
2. **Windows**: Double-click **`start-web.bat`** in the repository root.  
   **macOS / Linux**: Run `./start.sh` (or `node src/index.js --open`).
3. The offline English dashboard opens automatically at **`http://127.0.0.1:3457`**.

### Option B: Portable Windows Release (No Node.js Installation Required)
1. Download [kiro-claude-bridge-win-x64-portable-v4.1.0.zip](https://github.com/xuarehere/kiro-claude-bridge/releases/download/v4.1.0/kiro-claude-bridge-win-x64-portable-v4.1.0.zip) from [GitHub Releases](https://github.com/xuarehere/kiro-claude-bridge/releases/tag/v4.1.0).
2. Extract anywhere and double-click **`start-web.bat`** — the launcher automatically detects `./runtime/node.exe`.

### Connect Clients in 1 Click
1. Click **`Apply Kiro Proxy Mode`** in the Web Dashboard (`http://127.0.0.1:3457`).
2. Launch **`claude-desktop.exe`** or **`claude` (Claude Code CLI)** — all active Kiro models appear sorted **A–Z** (` ★Default`, ` ⚡Cached` suffixes in English).
3. When finished, click **`Disconnect & Restore Original`** or double-click **`restore.bat`** (`npm run restore`) to roll back every modified file cleanly.

---

## Client Integration & Code Examples

### 1. Claude Desktop & Claude Code CLI
Clicking **`Apply Kiro Proxy Mode`** backs up existing settings under `.backups/` and configures:
- **Claude Desktop 3P Gateway** (`Claude-3p/configLibrary/...` + `_meta.json` upsert using `claude-kiro-*` compliant IDs)
- **Claude Code CLI** (`~/.claude/settings.json` with `ANTHROPIC_BASE_URL=http://127.0.0.1:3456`)
- **CC Switch SQLite DB** (`~/.cc-switch/cc-switch.db`, updated via native `node:sqlite`)

### 2. Direct API Calls (`curl` & OpenAI / Anthropic SDKs)

<details>
<summary><b>Anthropic Messages API (`POST /v1/messages`) & Token Counting</b></summary>

```bash
curl http://127.0.0.1:3456/v1/messages \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-opus-5-5",
    "max_tokens": 512,
    "effort": "max",
    "messages": [{ "role": "user", "content": "Explain event loops concisely." }]
  }'
```

</details>

<details>
<summary><b>OpenAI Chat Completions (`POST /v1/chat/completions`) for Cursor / Cline / SDKs</b></summary>

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'http://127.0.0.1:3456/v1',
  apiKey: 'kiro-local-bridge',
});

const res = await client.chat.completions.create({
  model: 'deepseek-3.2',
  messages: [{ role: 'user', content: 'Write a quicksort in JS.' }],
});
console.log(res.choices[0].message.content);
```

</details>

---

## Plug-and-Play Architecture

![Kiro-Claude-Bridge System Architecture](docs/demos/images/architecture_en.svg)

Read deeper module whitepapers under [docs/](docs/README.md):
- [01. Multi-Protocol Proxy & Live-Aware Routing](docs/01_proxy_and_routing.md)
- [02. Claude Desktop `cEt` Bypass, Adapters & Sandbox Isolation](docs/02_desktop_bypass_and_adapters.md)
- [03. Zero-Dependency Architecture, UI Accessibility & Operations](docs/03_architecture_and_ops.md)

---

## Dynamic Model Matrix (A-Z)

Models merge live Kiro `/listAvailableModels` capabilities with native Claude definitions and stay sorted strictly alphabetically (`localeCompare(..., { sensitivity: 'base' })`):

| Model Display Name | Compliant Desktop ID | Context | Schema Reasoning Effort Levels |
| :--- | :--- | :--- | :--- |
| **Claude 3.5 Sonnet** | `claude-3-5-sonnet` | 200K | `none`, `low`, `medium`, `high` |
| **Claude 3.7 Sonnet** | `claude-3-7-sonnet` | 200K | `none`, `low`, `medium`, `high`, `xhigh`, `max` |
| **Claude Haiku 4.5 / 5.5** | `claude-haiku-4-5` / `5-5` | 200K | `none`, `low`, `medium`, `high` |
| **Claude Opus 4.8 / 5.5** ★ | `claude-opus-4-8` / `5-5` | 1M | `none`, `low`, `medium`, `high`, `xhigh`, `max` |
| **Claude Sonnet 4.5 / 5 / 5.5** | `claude-sonnet-4-5` / `5` / `5-5` | 1M | `none`, `low`, `medium`, `high`, `xhigh`, `max` |
| **DeepSeek v3.2** | `claude-kiro-v32` | 196K | *Fixed (non-reasoning)* |
| **GLM 5** | `claude-kiro-general5` | 196K | *Fixed (non-reasoning)* |
| **Kirin Inference GLM** | `claude-kiro-kirin` | 128K | *Fixed (non-reasoning)* |
| **MiniMax M2.1 / M2.5** | `claude-kiro-m21` / `m25` | 196K | *Fixed (non-reasoning)* |
| **Qwen3 Coder Next** | `claude-kiro-coder` | 256K | *Fixed (non-reasoning)* |
| **GPT 5.6 / Grok 4.7 / Kimi K3** | `claude-kiro-*` | 500K–1M | *Surfaced dynamically or in `--demo` sandbox* |

---

## API Compatibility Endpoints

Default proxy base: `http://127.0.0.1:3456` (loopback-restricted for credential safety).

| Protocol | Method & Path | Purpose |
| :--- | :--- | :--- |
| **Anthropic** | `POST /v1/messages` | Streaming SSE & JSON messages, tool use, effort resolution, abort propagation |
| **Anthropic** | `POST /v1/messages/count_tokens` | Input token estimation required by Claude Code CLI |
| **OpenAI** | `POST /v1/chat/completions` | Chat Completions streaming/JSON + tool calls |
| **OpenAI** | `POST /v1/responses` | Responses API streaming (`response.output_text.delta`) & JSON |
| **Discovery** | `GET /v1/models`, `GET /q/models` | Normalized live/demo model list sorted strictly A–Z |
| **Operations** | `GET /`, `/health`, `/credits` | Redacted token status & local session telemetry |

---

## Configuration & Environment Variables

See [.env.example](.env.example). Ports and language can also be set via CLI flags (`--proxy-port`, `--web-port`, `--lang`, `--demo`, `--takeover`) or `config/bridge-config.json`.

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PROXY_PORT` | `3456` | Local reverse proxy port |
| `WEB_PORT` | `3457` | Offline Web Dashboard port |
| `KIRO_DEMO_MODE` | *(unset)* | Set to `1` to enable zero-login isolated Judge Demo Mode |
| `KIRO_LANG` | `en` | Default locale (`en` or `zh-CN`) for Web UI & Desktop labels |
| `KIRO_VERSION` | `1.0.231` | Reported Kiro IDE client version |
| `KIRO_RUNTIME_ENDPOINT` | `https://runtime.us-east-1.kiro.dev` | Kiro Runtime HTTPS base URL |

---

## Zero Auto-Start & Zero-Pollution Rollback

- **Zero Auto-Start**: Never touches Windows `Startup`, `HKCU\...\Run`, scheduled tasks, macOS `launchd` plists, or Linux `systemd` units (`autoStartEnabled === false`).
- **Pristine Backups**: First write automatically archives original Claude Desktop, Claude Code, and CC Switch configs into `.backups/`.
- **One-Click Restore**: Run `restore.bat` (Windows) or `npm run restore` to stop local listeners and restore external client configs atomically.

---

## Verify Release Checksums (`SHA256SUMS.txt`)

Every tagged release publishes `SHA256SUMS.txt` generated during packaging:

```bash
# macOS / Linux
curl -LO https://github.com/xuarehere/kiro-claude-bridge/releases/download/v4.1.0/SHA256SUMS.txt
curl -LO https://github.com/xuarehere/kiro-claude-bridge/releases/download/v4.1.0/kiro-claude-bridge-source-v4.1.0.zip
sha256sum -c SHA256SUMS.txt --ignore-missing
```

```powershell
# Windows PowerShell
Get-FileHash .\kiro-claude-bridge-win-x64-portable-v4.1.0.zip -Algorithm SHA256
# Compare Hash (lowercase) against the matching entry in SHA256SUMS.txt
```

---

## Project Structure

```text
kiro-claude-bridge/
├── .kiro/                                   # Kiro specs (EARS + Design + Tasks), steering, hooks & read-only agent
├── kiro-power/power.json                    # Kiro Power manifest exposing safe diagnostic tools
├── start-web.bat / stop.bat / restore.bat   # Root Windows 1-click launchers (Pure 7-bit ASCII + CRLF)
├── start.sh / stop.sh                       # macOS / Linux launchers
├── bin/kiro-bridge.js                       # CLI entry point
├── config/model-settings.json               # User Effort & Thinking preferences
├── docs/                                    # Architecture whitepapers, Kiro judge guide, Devpost copy & video demos
├── scripts/                                 # Launchers, kiro-diag CLI, packager (SHA256SUMS.txt), & E2E verifier
├── src/
│   ├── adapters/                            # Claude Desktop, Claude Code, CC Switch, atomic backups
│   ├── config/                              # Persistent runtime port configuration
│   ├── kiro/                                # SSO auth refresh, live catalog, EventStream runtime, demo sandbox
│   ├── proxy/                               # Multi-protocol HTTP proxy, live router, port diagnostics, settings
│   ├── utils/http-app.js                    # Zero-dependency native node:http router & static engine
│   └── web/                                 # Web API server & offline i18n static UI (en.json / zh-CN.json)
└── tests/                                   # Built-in node --test unit & integration suites
```

---

## Troubleshooting & FAQ

- **Port `3456` occupied (`EADDRINUSE`) / Legacy `@colin3191/kiro-proxy` running?**  
  Open `http://127.0.0.1:3457`. The dashboard surfaces **Port Conflict Diagnostics** showing PID & command line, plus **`Take Over Port & Start Proxy`** (with an option to remove legacy `Startup\Kiro Proxy.lnk`) or **`Switch to Free Port (3458) & Sync`**. You can also run `start-web.bat --takeover`.
- **Want to verify your installation without touching real configs?**  
  Run `npm test` and `node scripts/kiro-diag.js status --demo`.

---

## Contributing & Security

- Read [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.
- Always run `npm test` before committing.

Released under the [MIT License](LICENSE).
