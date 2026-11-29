<div align="center">

# Kiro-Claude-Bridge

**零依赖、即插即用的 Kiro IDE 模型全量桥接网关与离线双语控制台 — 支持 Claude Desktop、Claude Code CLI 与 OpenAI 客户端**

[![CI](https://github.com/xuarehere/kiro-claude-bridge/actions/workflows/ci-release.yml/badge.svg)](https://github.com/xuarehere/kiro-claude-bridge/actions/workflows/ci-release.yml)
[![Release v4.1.0](https://img.shields.io/badge/Release-v4.1.0-0ea5e9.svg)](https://github.com/xuarehere/kiro-claude-bridge/releases/tag/v4.1.0)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/依赖体积-0%20个第三方%20NPM%20包-success.svg)](#即插即用架构)
[![Auto Start](https://img.shields.io/badge/开机自启-严禁且永久禁止-critical.svg)](#严禁自启与零污染恢复)
[![Models](https://img.shields.io/badge/模型列表-实时拉取并严格%20A--Z%20排序-purple.svg)](#动态模型目录-a-z)

[English](README.md) · [简体中文](README.zh-CN.md) · [Kiro 2026 参赛指南](docs/kiro.md) · [技术白皮书](docs/README.md) · [演示媒体](docs/demos/README.md) · [更新日志](CHANGELOG.md)

</div>

---

## 目录

- [项目简介](#项目简介)
- [60 秒零登录评测模式 (`--demo`)](#60-秒零登录评测模式---demo)
- [核心优势对比](#核心优势对比)
- [快速开始（即插即用）](#快速开始即插即用)
- [客户端接入与调用示例](#客户端接入与调用示例)
- [即插即用架构](#即插即用架构)
- [动态模型目录 (A-Z)](#动态模型目录-a-z)
- [API 协议兼容说明](#api-协议兼容说明)
- [环境变量与参数配置](#环境变量与参数配置)
- [严禁自启与零污染恢复](#严禁自启与零污染恢复)
- [校验发行包 SHA256SUMS.txt](#校验发行包-sha256sumstxt)
- [目录结构说明](#目录结构说明)
- [常见问题排错](#常见问题排错)

---

## 项目简介

**Kiro-Claude-Bridge (`v4.1.0`)** 是一款 **100% 独立运行、零第三方 npm 运行依赖** 的本地反向代理网关与离线双语 Web 控制台。它直接读取本机 Kiro IDE 的 OAuth / Social 登录凭证并实时镜像可用模型（严格按字母 **A–Z** 排序）—— 完整支持 **Claude 5.5 全系列三剑客**（`Claude Opus 5.5`、`Claude Sonnet 5.5`、`Claude Haiku 5.5`）、**DeepSeek v3.2**、**Qwen3 Coder Next**、**GLM 5**、**MiniMax M2.5 / M2.1**、**Grok 4.7** 与 **Kimi K3** —— 无缝接入 **Claude Desktop**、**Claude Code CLI** 及 Cursor / Continue / Cline 等 OpenAI 生态工具。

- **零依赖原生运行时 (`"dependencies": {}`)**：无需执行 `npm install`，彻底告别 `@colin3191/kiro-proxy`、`express` 或 Python 依赖，不引用任何外部网络 CDN。
- **英文默认 + 实时切换中文**：界面默认采用英文以贴合国际开源及 Kiro 2026 评审标准，右上角点击 **`中文`** 按钮即可实时切换简体中文，同时支持自适应深浅双主题高对比度渲染。
- **严禁 OS 开机自启**：绝不向 Windows 启动目录或注册表写入任何自启项，即开即用、随关随净。

![Kiro-Claude-Bridge 控制看板预览](docs/dashboard_preview_en.png)

---

## 60 秒零登录评测模式 (`--demo`)

评审专家或安全审计人员无需登录 AWS/Kiro 账号、也无需修改本机 Claude 配置，即可在 60 秒内完成全功能交互体验：

```bash
git clone https://github.com/xuarehere/kiro-claude-bridge.git
cd kiro-claude-bridge

# 启动零登录沙盒演示模式（同时开启 :3456 API 网关与 :3457 Web 看板）
npm run demo
# 若不需要自动弹出浏览器：
node src/index.js --demo
```

- 打开 **`http://127.0.0.1:3457?lang=zh-CN`**（或打开英文默认页后点击右上角 **`中文`** 按钮），即可测试全部 **20 个 A–Z 模型卡片**、推理深度设置弹窗、API 对话测试台与协议端点；宿主 `~/.claude.json` 与桌面客户端配置处于只读受保护状态。
- 详细评审说明请阅读 [docs/kiro.md](docs/kiro.md)、[docs/demos/README.md](docs/demos/README.md)，或直接观看 **YouTube 实录演示视频**：https://youtu.be/bk3r2uZPXOc 。

---

## 核心优势对比

| 特性维度 | 传统桥接方式 | Kiro-Claude-Bridge v4.1.0 |
| :--- | :--- | :--- |
| **依赖体积** | 全局 npm 安装 + `@colin3191/kiro-proxy` | **0 个第三方 npm 包**，下载源码即跑 |
| **打包形态** | 需手工配置 Node 与环境 | 提供 **免安装源码 ZIP / TGZ** 与 **内置 `node.exe` 的 Windows 便携包** + `SHA256SUMS.txt` |
| **双语与可访问性** | 单一语言与单主题 | **默认英文 + 实时 `EN`/`中文` 切换** + 深浅双主题高对比度排版 |
| **系统自启策略** | 私自写入 Windows 开机自启与 `.vbs` | **永久严禁任何开机自启**，支持一键检测并清除历史残留自启 |
| **Claude Desktop 列表** | 非 Anthropic 模型被客户端 `cEt` 正则屏蔽 | **`COMPLIANT_NAME_MAP` 无损透传 A–Z 全部激活模型** |
| **Claude 5.5 完整度** | 缺失或多出虚构名称 | **完整三剑客**：Opus 5.5 (1M)、Sonnet 5.5 (1M)、Haiku 5.5 (200K) |
| **动态能力感知** | 账号分层切换或模型下线后报错 | **`resolveEffectiveModel()` 实时目录感知 + 自动路由平滑降级** |
| **端口冲突处理** | `EADDRINUSE` 闪退或静默失败 | **自动识别占用进程 PID，界面一键接管或切换空闲端口 (`3458`)** |

---

## 快速开始（即插即用）

> **实机使用前置条件**：本地安装并登录一次 [Kiro IDE](https://kiro.dev/)（本地令牌缓存位于 `~/.aws/sso/cache/kiro-auth-token.json`）。若仅运行评测/开发验证，可直接使用 `npm run demo`。

### 方式一：源码包直跑（需本机 Node.js >= 20）
1. 下载解压 [kiro-claude-bridge-source-v4.1.0.zip](https://github.com/xuarehere/kiro-claude-bridge/releases/download/v4.1.0/kiro-claude-bridge-source-v4.1.0.zip) 或克隆仓库：
   ```bash
   git clone https://github.com/xuarehere/kiro-claude-bridge.git
   cd kiro-claude-bridge
   ```
2. **Windows**：直接双击根目录 **`start-web.bat`**（支持任意目录与中文路径，纯 7-bit ASCII + CRLF 编码）。  
   **macOS / Linux**：执行 `./start.sh`（或 `node src/index.js --open`）。
3. 浏览器将自动打开管理看板 **`http://127.0.0.1:3457`**，可在右上角切换 **`中文` / `EN`**。

### 方式二：Windows 绿色免安装便携版（无需预先安装 Node.js）
1. 前往 [GitHub Releases v4.1.0](https://github.com/xuarehere/kiro-claude-bridge/releases/tag/v4.1.0) 下载 **`kiro-claude-bridge-win-x64-portable-v4.1.0.zip`**。
2. 解压至任意文件夹后双击 **`start-web.bat`**，脚本会自动调用内置的 `./runtime/node.exe` 拉起全部服务。

### 一键接入与恢复
1. 点击网页看板上的 **一键接入 Kiro 模式 / Apply Kiro Proxy Mode**，程序会自动备份原始文件至 `.backups/` 并完成 Claude Desktop、Claude Code CLI 与 CC Switch 写入。
2. 启动 **`claude-desktop.exe`** 或在终端输入 **`claude`**，模型列表按 **A–Z** 顺序呈现（英文模式附加 ` ★Default`、` ⚡Cached` 标签；设置 `KIRO_LANG=zh` 或中文接口时保留对应中文后缀）。
3. 使用完毕后点击 **一键恢复原状 / Disconnect & Restore Original**，或直接运行 **`restore.bat`**（`npm run restore`）即可无损还原所有配置。

---

## 客户端接入与调用示例

### Anthropic & OpenAI 标准兼容调用
```bash
# 1. Anthropic Messages 流式/非流式接口
curl http://127.0.0.1:3456/v1/messages \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-opus-5-5",
    "max_tokens": 512,
    "effort": "max",
    "messages": [{ "role": "user", "content": "请简述本项目如何实现零依赖桥接。" }]
  }'
```

```javascript
// 2. Cursor / Continue / OpenAI SDK 调用示例
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'http://127.0.0.1:3456/v1',
  apiKey: 'kiro-local-bridge',
});

const reply = await client.chat.completions.create({
  model: 'qwen3-coder-next',
  messages: [{ role: 'user', content: '用 Node.js 写一个高性能 LRU Cache' }],
});
console.log(reply.choices[0].message.content);
```

---

## 即插即用架构

![Kiro-Claude-Bridge 中文系统架构图](docs/demos/images/architecture_zh.svg)

更多模块技术深度剖析见 [docs/README.md](docs/README.md)：
- [01. 多协议代理网关与动态模型路由](docs/01_proxy_and_routing.md)
- [02. Claude Desktop `cEt` 绕过与沙盒隔离](docs/02_desktop_bypass_and_adapters.md)
- [03. 零依赖设计、双语无障碍 UI 与运维规范](docs/03_architecture_and_ops.md)

---

## 动态模型目录 (A-Z)

代理网关启动时会结合 Kiro 账号实际权限定期拉取可用云端模型，并与 Kiro 原生 Claude 模型合并后 **严格按字母 A–Z 排序**：

| 模型名称 | 桌面端合规路由 ID | 上下文 | Schema 支持的推理深度等级 |
| :--- | :--- | :--- | :--- |
| **Claude 3.5 Sonnet** | `claude-3-5-sonnet` | 200K | `none`, `low`, `medium`, `high` |
| **Claude 3.7 Sonnet** | `claude-3-7-sonnet` | 200K | `none`, `low`, `medium`, `high`, `xhigh`, `max` |
| **Claude Haiku 4.5 / 5.5** | `claude-haiku-4-5` / `5-5` | 200K | `none`, `low`, `medium`, `high` |
| **Claude Opus 4.8 / 5.5** ★ | `claude-opus-4-8` / `5-5` | 1M | `none`, `low`, `medium`, `high`, `xhigh`, `max` |
| **Claude Sonnet 4.5 / 5 / 5.5** | `claude-sonnet-4-5` / `5` / `5-5` | 1M | `none`, `low`, `medium`, `high`, `xhigh`, `max` |
| **DeepSeek v3.2** | `claude-kiro-v32` | 196K | *固定（无额外推理参数）* |
| **GLM 5** | `claude-kiro-general5` | 196K | *固定（无额外推理参数）* |
| **Kirin Inference GLM** | `claude-kiro-kirin` | 128K | *固定（无额外推理参数）* |
| **MiniMax M2.1 / M2.5** | `claude-kiro-m21` / `m25` | 196K | *固定（无额外推理参数）* |
| **Qwen3 Coder Next** | `claude-kiro-coder` | 256K | *固定（无额外推理参数）* |
| **GPT 5.6 / Grok 4.7 / Kimi K3** | `claude-kiro-*` | 500K–1M | *当 Kiro 实时开启或 `--demo` 模式下呈现* |

---

## API 协议兼容说明

默认监听回环地址 `http://127.0.0.1:3456`（防止局域网凭据泄露）：

| 协议体系 | 接口端点 | 说明 |
| :--- | :--- | :--- |
| **Anthropic** | `POST /v1/messages` | 完整支持 SSE 流式输出、Tool Use 与单模型推理深度配置 |
| **Anthropic** | `POST /v1/messages/count_tokens` | Claude Code CLI 必需的快速上下文 Token 计算端点 |
| **OpenAI** | `POST /v1/chat/completions` | 兼容 Cursor / Continue / Cline 的流式对话与函数调用 |
| **OpenAI** | `POST /v1/responses` | 完整实现 OpenAI Responses API 流式事件与非流式 JSON |
| **模型列表** | `GET /v1/models`、`GET /q/models` | 返回按 A–Z 排好序的最新可用模型清单 |
| **健康状态** | `GET /`、`GET /health`、`GET /credits` | 返回脱敏的登录态信息与会话统计数据 |

---

## 环境变量与参数配置

参见 [.env.example](.env.example)。运行端口也可通过看板动态切换（持久保存至 `config/bridge-config.json`）。

| 环境变量 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `PROXY_PORT` | `3456` | 本地 API 反向代理端口 |
| `WEB_PORT` | `3457` | 离线管理控制台端口 |
| `KIRO_DEMO_MODE` | *（空）* | 设为 `1` 时进入零登录裁判演示沙盒 |
| `KIRO_LANG` | `en` | 界面及适配器同步默认语言（`en` 或 `zh-CN`） |
| `KIRO_VERSION` | `1.0.231` | 上报给 Kiro Runtime 的版本标识 |
| `KIRO_RUNTIME_ENDPOINT` | `https://runtime.us-east-1.kiro.dev` | Kiro 上游网关地址 |

---

## 严禁自启与零污染恢复

1. **严禁自启**：绝不会安装 Windows 启动快捷方式、注册表 `Run` 键、macOS `launchd` 或 Linux `systemd` 服务（`autoStartEnabled === false`）。
2. **自动初始快照**：写入外部配置前自动存档至 `.backups/`。
3. **无痕回滚**：通过看板恢复按钮、双击根目录 `restore.bat` 或运行 `npm run restore`，即可关闭进程并将外部客户端配置恢复如初。

---

## 校验发行包 SHA256SUMS.txt

每个 GitHub Release 均附带可复现构建生成的 **`SHA256SUMS.txt`**：

```bash
# macOS / Linux
curl -LO https://github.com/xuarehere/kiro-claude-bridge/releases/download/v4.1.0/SHA256SUMS.txt
curl -LO https://github.com/xuarehere/kiro-claude-bridge/releases/download/v4.1.0/kiro-claude-bridge-source-v4.1.0.zip
sha256sum -c SHA256SUMS.txt --ignore-missing
```

```powershell
# Windows PowerShell
Get-FileHash .\kiro-claude-bridge-win-x64-portable-v4.1.0.zip -Algorithm SHA256
```

---

## 目录结构说明

```text
kiro-claude-bridge/
├── .kiro/                                   # Kiro EARS 规约、Steering、Hooks 与只读诊断 Agent
├── kiro-power/power.json                    # Kiro Power 清单（暴露安全只读诊断指令）
├── start-web.bat / stop.bat / restore.bat   # 根目录 Windows 一键脚本 (纯 7-bit ASCII + CRLF)
├── start.sh / stop.sh                       # macOS / Linux 启动与停止脚本
├── config/model-settings.json               # 单模型推理深度持久配置
├── docs/                                    # 技术白皮书、Kiro 参赛指南、Devpost 文案与演示视频
├── scripts/                                 # 打包器（含 SHA256SUMS.txt）、只读诊断 CLI 与全量验证
├── src/                                     # 零依赖核心源码（auth / catalog / runtime / proxy / web / adapters）
└── tests/                                   # Node 原生 node --test 自动化回归测试套件
```

---

## 常见问题排错

- **提示 `EADDRINUSE: address already in use :::3456` 端口冲突？**  
  直接访问 **`http://127.0.0.1:3457`**，页面顶部会出现端口冲突诊断横幅，精确列出占用进程 **PID 与命令行**，支持点击一键接管端口（同时清理历史遗留自启快捷方式）或切换至空闲端口 (`3458`)；也可带参数运行 `start-web.bat --takeover`。
- **如何在提交代码前运行全部自检？**  
  运行 `npm test` 以及 `node scripts/kiro-diag.js status --demo`。

遵循 [MIT 开源协议](LICENSE) 发布。
