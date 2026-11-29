# Demo Media, Architecture Diagrams & Test Inputs Gallery

[← Docs Hub](../README.md) | [Kiro 2026 Judge Guide (EN)](../kiro_en.md) | [Kiro 2026 参赛指南 (中文)](../kiro.md)

All demo assets in this directory were generated reproducibly in **Zero-Login Demo Mode (`npm run demo`)** without host credentials or external CDNs.

---

## 1. Recorded Walkthrough Video (`H.264 / yuv420p`)

- **YouTube Watch Link**: https://youtu.be/bk3r2uZPXOc

| Video | Resolution & FPS | Codec | Duration & Size | Walkthrough Coverage |
| :--- | :--- | :--- | :--- | :--- |
| **[demo_walkthrough_en.mp4](videos/demo_walkthrough_en.mp4)** | `1280x720` @ `25 fps` | `h264` (`yuv420p`) | `16.4s` (`2.31 MB`) | English Dashboard load (`--demo`), A–Z 20-Model Matrix, Reasoning Effort Modal, Interactive API Playground request on `Claude Opus 5.5` (`high`), Live Proxy Logs verification, and live `EN` ↔ `中文` language toggle. |

### Midpoint Keyframe Preview
![Recorded Demo Keyframe](images/demo_keyframe_mid.jpg)

---

## 2. Programmatic Architecture Diagrams (SVG)

Generated deterministically via [generate-arch-svg.mjs](../../scripts/generate-arch-svg.mjs) (`npm run arch`):

- **English**: [architecture_en.svg](images/architecture_en.svg)
- **简体中文**: [architecture_zh.svg](images/architecture_zh.svg)

---

## 3. Interactive UI Screenshots & WCAG Contrast Audits

Every UI screen was verified via Playwright across dark/light themes and desktop (`1280px`) + mobile (`390px`) viewports (`WCAG AA >= 4.5` contrast ratio, zero horizontal overflow):

| Asset | Viewport & Theme | What It Shows |
| :--- | :--- | :--- |
| **[../dashboard_preview_en.png](../dashboard_preview_en.png)** | `1280x720` · Daylight | English-default Dashboard hero, Demo Sandbox banner, Overview cards, and A–Z Model Matrix header. |
| **[playground_and_logs_en.png](images/playground_and_logs_en.png)** | `1280x720` · Daylight | Interactive API Playground live test response + Live Proxy Logs trace (`POST /v1/messages 200`). |
| **[ui_audit_dark_1280.png](images/ui_audit_dark_1280.png)** | `1280px` · Dark Slate | WCAG contrast verification capture in Dark theme (desktop). |
| **[ui_audit_light_1280.png](images/ui_audit_light_1280.png)** | `1280px` · Light Mode | WCAG contrast verification capture in Light theme (desktop). |
| **[ui_audit_dark_390.png](images/ui_audit_dark_390.png)** | `390px` · Dark Slate | Responsive mobile layout verification (`scrollWidth <= innerWidth`). |
| **[ui_audit_light_390.png](images/ui_audit_light_390.png)** | `390px` · Light Mode | Responsive mobile light-theme verification (`scrollWidth <= innerWidth`). |

---

## 4. Deduplicated Sample Test Inputs

| Input File | MD5 Checksum | Purpose | Replay Command (`--demo`) |
| :--- | :--- | :--- | :--- |
| **[sample_messages_request.json](inputs/sample_messages_request.json)** | `306e0334fa1c9b9bad4fc97e3f70a18c` | Minimal Anthropic Messages API request targeting `claude-opus-5.5` with `effort: "high"`. | `curl -s http://127.0.0.1:3456/v1/messages -H "Content-Type: application/json" -d @docs/demos/inputs/sample_messages_request.json` |
