# Technical Steering — Kiro-Claude-Bridge

- **Runtime**: Node.js `>= 20` native ES Modules (`"type": "module"`). Zero external runtime npm packages (`"dependencies": {}`), zero build step, zero external web UI CDNs.
- **Network Safety**: HTTP gateway (`127.0.0.1:3456`) and Web Dashboard (`127.0.0.1:3457`) MUST bind exclusively to loopback (`127.0.0.1`). Upstream calls strictly target HTTPS Kiro / AWS Q OIDC endpoints except in `--demo` mode where outbound network calls are disabled.
- **Security & Secret Hygiene**:
  - Never print raw OAuth `accessToken` or `refreshToken` strings into HTTP responses, logs, screenshots, or Git-tracked files.
  - Never hardcode personal filesystem paths (use `os.homedir()` or `$HOME` / `%USERPROFILE%`).
- **Windows Batch Safety**: All `.bat` wrappers under `scripts/` MUST remain pure 7-bit ASCII with `CRLF` line endings and begin with `@echo off` + `chcp 65001 >nul` + `cd /d "%~dp0\.."` to work cleanly on GBK/non-ASCII Windows paths.
- **Verification**: Any code change must preserve 100% pass rate on `npm test` (`node scripts/run-tests.js`) plus strict EN/zh-CN i18n key/placeholder parity.
