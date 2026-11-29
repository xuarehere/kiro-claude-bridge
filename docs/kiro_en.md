# Kiro 2026 Contest Guide — Kiro-Claude-Bridge

[English](kiro_en.md) | [简体中文](kiro.md)

This guide enables hackathon judges and Kiro IDE reviewers to evaluate **Kiro-Claude-Bridge (`v4.1.0`)** from scratch in under 60 seconds **without signing in to AWS/Kiro, installing npm packages, or touching host Claude configurations**.

---

## 1. Zero-Login Judge Evaluation (60-Second Quickstart)

Prerequisites: **Node.js `>= 20.0.0`** (zero `npm install` needed).

```bash
git clone https://github.com/xuarehere/kiro-claude-bridge.git
cd kiro-claude-bridge

# 1. Start both API Proxy (:3456) and Web Dashboard (:3457) in isolated Demo Mode
npm run demo
# Or without auto-opening browser:
node src/index.js --demo
```

Once running:
1. Open **`http://127.0.0.1:3457`** in any browser:
   - Displays the **English-default UI** with live **`EN` / `中文`** switching in the top bar.
   - Displays the **Demo Mode** banner indicating host configs (`~/.claude.json`, Claude Desktop) are strictly protected and read-only.
   - Displays all **20 A–Z sorted models** (including `Claude Haiku 5.5`, `Claude Opus 5.5`, `Claude Sonnet 5.5`), clickable Reasoning Effort modals, and interactive **API Playground** chat tests.
2. Probe multi-protocol API endpoints directly in another terminal:
   ```bash
   # Anthropic Messages API
   curl -s http://127.0.0.1:3456/v1/messages \
     -H "Content-Type: application/json" \
     -d '{"model":"claude-opus-5.5","max_tokens":128,"messages":[{"role":"user","content":"Verify demo routing"}]}'

   # OpenAI Chat Completions API
   curl -s http://127.0.0.1:3456/v1/chat/completions \
     -H "Content-Type: application/json" \
     -d '{"model":"deepseek-3.2","messages":[{"role":"user","content":"Hello from OpenAI SDK"}]}'
   ```
3. Run deterministic automated unit + integration tests:
   ```bash
   npm test
   ```
4. Stop cleanly (`npm run stop` or `Ctrl+C`).

---

## 2. How Kiro Powered Development (`.kiro/` Overlay)

All Kiro spec-driven artifacts, steering files, automated IDE hooks, read-only custom agents, and power definitions live side-by-side without altering production startup:

| Kiro Feature | Repository Path | Purpose |
| :--- | :--- | :--- |
| **EARS Requirements** | [requirements.md](../.kiro/specs/kiro-claude-bridge/requirements.md) | Formal `WHEN / THE / SHALL / IF / THEN` requirements across proxy, adapters, UI, i18n, and security. |
| **Architecture & Properties** | [design.md](../.kiro/specs/kiro-claude-bridge/design.md) | Interface contracts, graceful fallback matrix, and testable `Property 1`–`Property 8`. |
| **Implementation Tasks** | [tasks.md](../.kiro/specs/kiro-claude-bridge/tasks.md) | Traceable breakdown from Phase 1 standalone bridge through Phase 3 OSS/contest polish. |
| **Steering Files** | [product.md](../.kiro/steering/product.md), [tech.md](../.kiro/steering/tech.md), [structure.md](../.kiro/steering/structure.md) | Enforces zero npm deps, pure ASCII/CRLF `.bat` rules, zero auto-start, and A–Z catalog ordering. |
| **Kiro IDE Hooks** | [pre-commit-hygiene.json](../.kiro/hooks/pre-commit-hygiene.json), [test-and-i18n-verify.json](../.kiro/hooks/test-and-i18n-verify.json) | Automated batch ASCII/CRLF verification and live `npm test` on code/i18n edits. |
| **Read-Only Agent** | [bridge-diagnostics.md](../.kiro/agents/bridge-diagnostics.md) | Inspects auth state, model catalog, and live routing via `node scripts/kiro-diag.js` with writes denied. |
| **Kiro Power** | [power.json](../kiro-power/power.json) | Declarative diagnostics & demo launcher commands backed by [kiro-diag.js](../scripts/kiro-diag.js). |

---

## 3. Read-Only Diagnostic CLI (`scripts/kiro-diag.js`)

Judges or agents can inspect routing and redacted auth telemetry in a single command:

```bash
node scripts/kiro-diag.js status --demo
node scripts/kiro-diag.js catalog --demo
node scripts/kiro-diag.js route claude-opus-5.5 --demo
```

---

## 4. Related Documentation & Demo Media

- **English Architecture Whitepapers**: [docs/README.md](README.md) · [Proxy & Routing](01_proxy_and_routing.md) · [Desktop Bypass & Adapters](02_desktop_bypass_and_adapters.md) · [Architecture & Ops](03_architecture_and_ops.md)
- **Devpost Submission Draft**: [devpost_submission_en.md](devpost_submission_en.md)
- **Recorded Walkthrough Video & Screenshots**: [demos/README.md](demos/README.md) · **YouTube**: https://youtu.be/bk3r2uZPXOc
