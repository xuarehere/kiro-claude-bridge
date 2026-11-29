# Kiro 2026 参赛指南 — Kiro-Claude-Bridge

[English](kiro_en.md) | [简体中文](kiro.md)

本指南方便 Kiro 2026 评审与开发者在 **无需登录 AWS / Kiro 账号、无需执行 `npm install`、也不改动本机 Claude 配置** 的情况下，于 60 秒内完成全功能体验。

---

## 1. 零登录评审体验（60 秒快速验证）

环境要求：**Node.js `>= 20.0.0`**（零第三方运行时依赖）。

```bash
git clone https://github.com/xuarehere/kiro-claude-bridge.git
cd kiro-claude-bridge

# 启动零登录沙盒演示模式（同时拉起 :3456 API 网关 与 :3457 Web 看板）
npm run demo
# 若不需要自动弹出浏览器，可执行：
node src/index.js --demo
```

启动后可立即验证：
1. 访问 **`http://127.0.0.1:3457`**：
   - 默认加载 **English 界面**，顶部右上角点击 **`中文` / `EN`** 可实时无刷新切换全站语言。
   - 页面顶部显式展示 **Demo Mode** 横幅，明确提示本机 `~/.claude.json` 与 Claude Desktop 配置均处于只读受保护状态。
   - 查看严格 A–Z 排序的 **20 个完整模型列表**（含 `Claude Haiku 5.5`、`Claude Opus 5.5`、`Claude Sonnet 5.5`）、推理深度 Modal 与内置 API Playground 对话测试。
2. 直接调用本地多协议 API 端点：
   ```bash
   curl -s http://127.0.0.1:3456/v1/messages \
     -H "Content-Type: application/json" \
     -d '{"model":"claude-opus-5.5","max_tokens":128,"messages":[{"role":"user","content":"Verify demo routing"}]}'
   ```
3. 运行零依赖自动化测试套件：
   ```bash
   npm test
   ```
4. 使用 `npm run stop` 或 `Ctrl+C` 干净退出。

---

## 2. `.kiro/` 规范驱动与工程护栏体系

| Kiro 能力 | 仓库路径 | 作用说明 |
| :--- | :--- | :--- |
| **EARS 需求规约** | [requirements.md](../.kiro/specs/kiro-claude-bridge/requirements.md) | 以 `WHEN / THE / SHALL / IF / THEN` 规范定义代理网关、模型目录、适配器和安全性要求。 |
| **系统设计与可验证属性** | [design.md](../.kiro/specs/kiro-claude-bridge/design.md) | 模块接口边界、优雅降级策略及映射到测试的 `Property 1`–`Property 8`。 |
| **任务追踪清单** | [tasks.md](../.kiro/specs/kiro-claude-bridge/tasks.md) | 覆盖独立原生桥接、零登录评测模式与中英文双语规范开源交付。 |
| **Steering 上下文指导** | [product.md](../.kiro/steering/product.md)、[tech.md](../.kiro/steering/tech.md)、[structure.md](../.kiro/steering/structure.md) | 固化零依赖、禁止系统开机自启、`127.0.0.1` 监听、Pure ASCII/CRLF `.bat` 约束。 |
| **IDE 自动化 Hooks** | [pre-commit-hygiene.json](../.kiro/hooks/pre-commit-hygiene.json)、[test-and-i18n-verify.json](../.kiro/hooks/test-and-i18n-verify.json) | 在提交前和文件改动后自动检验批处理编码格式与 `npm test` 全量测试。 |
| **只读诊断自定义 Agent** | [bridge-diagnostics.md](../.kiro/agents/bridge-diagnostics.md) | 通过只读命令检查认证状态、模型目录与真实路由链路，严禁修改宿主配置文件。 |
| **Kiro Power 清单** | [power.json](../kiro-power/power.json) | 暴露只读诊断脚本 [kiro-diag.js](../scripts/kiro-diag.js) 与 `--demo` 快捷命令。 |

---

## 3. 只读诊断 CLI (`scripts/kiro-diag.js`)

```bash
node scripts/kiro-diag.js status --demo
node scripts/kiro-diag.js catalog --demo
node scripts/kiro-diag.js route claude-opus-5.5 --demo
```

---

## 4. 相关文档与演示视频

- **技术白皮书与模块架构**：[docs/README.md](README.md) · [代理与动态路由](01_proxy_and_routing.md) · [桌面客户端绕过与适配器](02_desktop_bypass_and_adapters.md) · [系统架构与运维脚本](03_architecture_and_ops.md)
- **Devpost 参赛提交文案（英文）**：[devpost_submission_en.md](devpost_submission_en.md)
- **实录操作演示视频与截图画廊**：[demos/README.md](demos/README.md)
