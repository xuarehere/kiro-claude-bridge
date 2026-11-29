# Kiro-Claude-Bridge Technical Documentation Hub

[← Back to Project README](../README.md) | [Kiro 2026 Judge Guide (EN)](kiro_en.md) | [Kiro 2026 参赛指南 (中文)](kiro.md)

---

## Architecture & Module Whitepapers

| Module Document | Covered Source Modules | Key Engineering Topics |
| :--- | :--- | :--- |
| **[01. Multi-Protocol Proxy & Live Routing](01_proxy_and_routing.md)** | `src/proxy/server.js`, `src/proxy/model-router.js`, `src/kiro/catalog.js`, `src/kiro/runtime.js`, `src/kiro/auth.js` | Anthropic/OpenAI/Responses translation, AWS Q Binary EventStream framing, `resolveEffectiveModel()`, A–Z catalog normalization, and OAuth refresh. |
| **[02. Claude Desktop Bypass, Adapters & Sandbox Safety](02_desktop_bypass_and_adapters.md)** | `src/adapters/claude-desktop.js`, `claude-code.js`, `cc-switch.js`, `backup-manager.js`, `src/kiro/demo-mode.js` | `COMPLIANT_NAME_MAP` defeating Claude Desktop's `cEt` filter, atomic `.backups/`, EN/zh-CN localized suffixes, and `--demo` read-only protection. |
| **[03. Zero-Dependency Architecture, UI Accessibility & Ops](03_architecture_and_ops.md)** | `src/web/*`, `src/proxy/port-manager.js`, `src/config/runtime-config.js`, `scripts/*.bat`, `scripts/package-release.js` | Offline zero-CDN dashboard, EN/`zh-CN` live i18n, WCAG dark/light CSS, port conflict recovery, pure ASCII/CRLF batch wrappers, zero OS auto-start. |

---

## Contest, Media & Packaging Resources

- **Architecture Diagram (English)**: [architecture_en.svg](demos/images/architecture_en.svg)
- **Architecture Diagram (简体中文)**: [architecture_zh.svg](demos/images/architecture_zh.svg)
- **Demo Video, Screenshots & Inputs**: [demos/README.md](demos/README.md)
- **Devpost Submission Copy**: [devpost_submission_en.md](devpost_submission_en.md)
- **Kiro Spec-Driven Harness**: [requirements.md](../.kiro/specs/kiro-claude-bridge/requirements.md) · [design.md](../.kiro/specs/kiro-claude-bridge/design.md) · [tasks.md](../.kiro/specs/kiro-claude-bridge/tasks.md)
