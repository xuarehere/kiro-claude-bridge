#!/usr/bin/env node
/**
 * scripts/generate-arch-svg.mjs - Programmatic generator for EN/zh-CN architecture SVGs.
 * Uses deterministic grid geometry and elbow paths to guarantee zero overlapping labels.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'docs', 'demos', 'images');

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function drawCard({ x, y, w, h, title, lines, accent = '#38bdf8', fill = '#162033', stroke = '#2b3e5c', tag = '' }) {
  const titleY = y + 30;
  const tagWidth = tag ? Math.max(70, tag.length * 7 + 16) : 0;
  const tagEl = tag
    ? `<rect x="${x + w - tagWidth - 14}" y="${y + 13}" width="${tagWidth}" height="22" rx="11" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-opacity="0.55" stroke-width="1"/>
       <text x="${x + w - tagWidth / 2 - 14}" y="${y + 28}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${accent}">${esc(tag)}</text>`
    : '';

  const lineEls = lines
    .map((line, i) => {
      const ly = y + 58 + i * 21;
      const isMono = line.startsWith('/') || line.startsWith('src/') || line.includes('ANTHROPIC_');
      return `<text x="${x + 18}" y="${ly}" font-size="12" font-family="${
        isMono ? 'ui-monospace, Consolas, monospace' : 'Inter, Segoe UI, Microsoft YaHei, sans-serif'
      }" fill="${i === 0 ? '#cbd5e1' : '#94a3b8'}">${esc(line)}</text>`;
    })
    .join('\n      ');

  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
      <rect x="${x}" y="${y}" width="5" height="${h}" rx="3" fill="${accent}"/>
      <text x="${x + 18}" y="${titleY}" font-size="14" font-weight="700" fill="#f8fafc">${esc(title)}</text>
      ${tagEl}
      ${lineEls}
    </g>
  `;
}

function drawElbowArrow(d, color = '#38bdf8', markerId = 'arrow-sky', label = null) {
  const badge = label
    ? (() => {
        const bw = Math.max(76, label.text.length * 6.8 + 18);
        return `<rect x="${label.x - bw / 2}" y="${label.y - 11}" width="${bw}" height="21" rx="6" fill="#0b1120" stroke="${color}" stroke-opacity="0.5" stroke-width="1"/>
                <text x="${label.x}" y="${label.y + 3}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${color}">${esc(label.text)}</text>`;
      })()
    : '';
  return `
    <g>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" marker-end="url(#${markerId})"/>
      ${badge}
    </g>
  `;
}

function renderArchitectureSvg(copy) {
  const width = 1280;
  const height = 700;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(copy.ariaTitle)}">
  <defs>
    <linearGradient id="bg-grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1120"/>
      <stop offset="100%" stop-color="#111b2e"/>
    </linearGradient>
    <marker id="arrow-sky" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/>
    </marker>
    <marker id="arrow-green" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399"/>
    </marker>
    <marker id="arrow-amber" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24"/>
    </marker>
  </defs>

  <style>
    text { font-family: Inter, 'Segoe UI', 'Microsoft YaHei', Arial, sans-serif; }
  </style>

  <!-- Background Frame -->
  <rect width="${width}" height="${height}" rx="16" fill="url(#bg-grad)"/>
  <rect x="16" y="16" width="${width - 32}" height="${height - 32}" rx="12" fill="none" stroke="#1e293b" stroke-width="1.5"/>

  <!-- Header -->
  <text x="44" y="54" font-size="22" font-weight="800" fill="#f8fafc">${esc(copy.headerTitle)}</text>
  <text x="44" y="78" font-size="13.5" fill="#94a3b8">${esc(copy.headerSub)}</text>
  <rect x="1014" y="34" width="222" height="32" rx="16" fill="#34d399" fill-opacity="0.14" stroke="#34d399" stroke-opacity="0.5"/>
  <text x="1125" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#34d399">${esc(copy.headerPill)}</text>

  <!-- Column Headers -->
  <text x="44" y="114" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="#38bdf8">${esc(copy.col1)}</text>
  <text x="454" y="114" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="#a78bfa">${esc(copy.col2)}</text>
  <text x="896" y="114" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="#34d399">${esc(copy.col3)}</text>

  <!-- Column 1: Clients (x=44, w=320) -->
  ${drawCard({
    x: 44,
    y: 128,
    w: 320,
    h: 126,
    title: copy.c1Title,
    tag: 'cEt Bypass',
    accent: '#38bdf8',
    lines: copy.c1Lines,
  })}

  ${drawCard({
    x: 44,
    y: 274,
    w: 320,
    h: 126,
    title: copy.c2Title,
    tag: 'CLI',
    accent: '#38bdf8',
    lines: copy.c2Lines,
  })}

  ${drawCard({
    x: 44,
    y: 420,
    w: 320,
    h: 126,
    title: copy.c3Title,
    tag: 'OpenAI SDK',
    accent: '#38bdf8',
    lines: copy.c3Lines,
  })}

  <!-- Column 2: Bridge Gateway Container (x=444..816) -->
  <rect x="444" y="128" width="372" height="418" rx="14" fill="#131c31" stroke="#334155" stroke-width="1.5" stroke-dasharray="6 4"/>
  ${drawCard({
    x: 460,
    y: 144,
    w: 340,
    h: 120,
    title: copy.m1Title,
    tag: ':3456',
    accent: '#a78bfa',
    lines: copy.m1Lines,
  })}
  ${drawCard({
    x: 460,
    y: 280,
    w: 340,
    h: 120,
    title: copy.m2Title,
    tag: 'A-Z + Live',
    accent: '#fbbf24',
    lines: copy.m2Lines,
  })}
  ${drawCard({
    x: 460,
    y: 414,
    w: 340,
    h: 116,
    title: copy.m3Title,
    tag: ':3457 UI',
    accent: '#38bdf8',
    lines: copy.m3Lines,
  })}

  <!-- Column 3: Native Kiro Runtime vs Sandbox Demo (x=896, w=340) -->
  ${drawCard({
    x: 896,
    y: 128,
    w: 340,
    h: 128,
    title: copy.r1Title,
    tag: 'OIDC / Social',
    accent: '#34d399',
    lines: copy.r1Lines,
  })}
  ${drawCard({
    x: 896,
    y: 276,
    w: 340,
    h: 128,
    title: copy.r2Title,
    tag: 'EventStream',
    accent: '#34d399',
    lines: copy.r2Lines,
  })}
  ${drawCard({
    x: 896,
    y: 422,
    w: 340,
    h: 124,
    title: copy.r3Title,
    tag: '--demo',
    accent: '#fbbf24',
    lines: copy.r3Lines,
  })}

  <!-- Footer Banner: Security & Contest Guarantees -->
  <rect x="44" y="570" width="1192" height="84" rx="12" fill="#0f172a" stroke="#1e293b" stroke-width="1.5"/>
  <text x="64" y="598" font-size="13.5" font-weight="700" fill="#f8fafc">${esc(copy.footerTitle)}</text>
  <text x="64" y="623" font-size="12.5" fill="#94a3b8">${esc(copy.footerLine1)}</text>
  <text x="64" y="643" font-size="12.5" fill="#94a3b8">${esc(copy.footerLine2)}</text>

  <!-- Orthogonal Bus Connectors (Col 1 -> Col 2 Proxy :3456) -->
  ${drawElbowArrow('M 364 191 H 458', '#38bdf8', 'arrow-sky', { x: 404, y: 170, text: '127.0.0.1' })}
  ${drawElbowArrow('M 364 337 H 404 V 210 H 458', '#38bdf8', 'arrow-sky')}
  ${drawElbowArrow('M 364 483 H 404 V 228 H 458', '#38bdf8', 'arrow-sky')}

  <!-- Proxy -> Model Router -->
  ${drawElbowArrow('M 630 264 V 278', '#fbbf24', 'arrow-amber')}

  <!-- Col 2 -> Col 3 Connectors -->
  ${drawElbowArrow('M 800 192 H 894', '#34d399', 'arrow-green', { x: 856, y: 172, text: 'Auth' })}
  ${drawElbowArrow('M 800 340 H 894', '#34d399', 'arrow-green', { x: 856, y: 318, text: 'TLS Stream' })}
  ${drawElbowArrow('M 800 368 H 848 V 484 H 894', '#fbbf24', 'arrow-amber', { x: 856, y: 462, text: 'Demo Route' })}
</svg>`;
}

const EN_COPY = {
  ariaTitle: 'Kiro-Claude-Bridge System Architecture Diagram',
  headerTitle: 'Kiro-Claude-Bridge v4.1.0 — Standalone Architecture',
  headerSub: 'Zero npm Dependencies • Loopback-Only API Gateway • Bilingual Web UI & Zero-Login Demo Sandbox',
  headerPill: 'Node.js >= 20 Native ESM',
  col1: '1. LOCAL AI CLIENTS',
  col2: '2. BRIDGE GATEWAY & DASHBOARD',
  col3: '3. NATIVE KIRO RUNTIME / DEMO',
  c1Title: 'Claude Desktop App',
  c1Lines: [
    'Reversible claude-kiro-* sync',
    'COMPLIANT_NAME_MAP bypasses cEt filter',
    'Auto .backups/ snapshot before write',
  ],
  c2Title: 'Claude Code CLI',
  c2Lines: [
    'ANTHROPIC_BASE_URL=127.0.0.1:3456',
    'claude-opus-5.5 / sonnet-5.5 / haiku-5.5',
    'One-click restore via npm run restore',
  ],
  c3Title: 'OpenAI & Client SDKs',
  c3Lines: [
    '/v1/chat/completions & /v1/responses',
    '/v1/messages & /v1/messages/count_tokens',
    '/v1/models (strict A-Z sorted matrix)',
  ],
  m1Title: 'Multi-Protocol Proxy',
  m1Lines: [
    'src/proxy/server.js (127.0.0.1:3456)',
    'Effort modal persistence & SSE translation',
    'Token-redacted diagnostics & error JSON',
  ],
  m2Title: 'Model Router & Catalog',
  m2Lines: [
    'src/proxy/model-router.js + catalog.js',
    'Dynamic Kiro tier adaptation & A-Z sort',
    'Preserves original model effort schema',
  ],
  m3Title: 'Zero-CDN Web Dashboard',
  m3Lines: [
    'src/web/web-server.js (127.0.0.1:3457)',
    'Default EN + live EN/zh-CN toggle & Playground',
    'Port conflict recovery + Zero OS Auto-Start',
  ],
  r1Title: 'Native Kiro Auth',
  r1Lines: [
    'src/kiro/auth.js -> kiro-auth-token.json',
    'Automatic AWS SSO OIDC / Social refresh',
    'Zero raw token exposure in UI or logs',
  ],
  r2Title: 'AWS Q EventStream',
  r2Lines: [
    'src/kiro/runtime.js -> Q Developer HTTPS',
    'Native frame decoder (no external proxy)',
    'Translates tool calls & streaming deltas',
  ],
  r3Title: 'Judge Demo Sandbox',
  r3Lines: [
    'src/kiro/demo-mode.js (--demo / KIRO_DEMO_MODE)',
    'Full 20-model catalog & realistic SSE replies',
    'Read-only guard protects host user files',
  ],
  footerTitle: 'Security, Portability & Kiro 2026 Engineering Guarantees',
  footerLine1: '• Zero Third-Party npm Packages ("dependencies": {})  • Loopback 127.0.0.1 Binding Only  • Zero Windows Startup / macOS launchd / Linux systemd Auto-Start',
  footerLine2: '• Pure 7-bit ASCII + CRLF Batch Launchers  • Synchronized en.json / zh-CN.json (WCAG >= 4.5 Dark & Light Themes)  • Reproducible SHA256SUMS.txt Releases',
};

const ZH_COPY = {
  ariaTitle: 'Kiro-Claude-Bridge 系统架构图',
  headerTitle: 'Kiro-Claude-Bridge v4.1.0 — 零依赖独立桥接架构',
  headerSub: '零第三方 npm 依赖 • 纯回环 127.0.0.1 网关 • 中英文实时切换看板与零登录评测沙盒',
  headerPill: 'Node.js >= 20 原生 ESM',
  col1: '1. 本地 AI 客户端',
  col2: '2. 桥接网关与 Web 看板',
  col3: '3. 原生 Kiro 运行时 / 沙盒',
  c1Title: 'Claude Desktop 桌面端',
  c1Lines: [
    '可逆 claude-kiro-* 合规模型映射',
    'COMPLIANT_NAME_MAP 绕过 cEt 过滤正则',
    '写入前自动保存 .backups/ 快照，随时还原',
  ],
  c2Title: 'Claude Code CLI 终端',
  c2Lines: [
    'ANTHROPIC_BASE_URL=127.0.0.1:3456',
    '原生支持 Claude Opus/Sonnet/Haiku 5.5',
    '一键恢复原始环境：npm run restore',
  ],
  c3Title: 'OpenAI 与第三方客户端',
  c3Lines: [
    '/v1/chat/completions 与 /v1/responses',
    '/v1/messages 与 /v1/messages/count_tokens',
    '/v1/models（严格按 A-Z 字母序排列）',
  ],
  m1Title: '多协议代理网关服务器',
  m1Lines: [
    'src/proxy/server.js (127.0.0.1:3456)',
    '单模型推理深度持久化与 SSE 流式转换',
    '日志脱敏防护，返回规范化错误 JSON',
  ],
  m2Title: '动态模型路由与目录',
  m2Lines: [
    'src/proxy/model-router.js + catalog.js',
    '自动感知 Kiro 账号权限分层与模型轮换',
    '保留原始模型推理深度元数据与别名',
  ],
  m3Title: '零外部 CDN 双语看板',
  m3Lines: [
    'src/web/web-server.js (127.0.0.1:3457)',
    '默认英文 + 一键 EN/中文 切换与对话调试台',
    '端口占用冲突优雅接管 • 严禁系统开机自启',
  ],
  r1Title: '原生 Kiro OAuth 鉴权',
  r1Lines: [
    'src/kiro/auth.js -> kiro-auth-token.json',
    '自动续期 AWS SSO OIDC / Social 登录态',
    '界面与诊断接口永不回显真实令牌',
  ],
  r2Title: 'AWS Q 二进制流引擎',
  r2Lines: [
    'src/kiro/runtime.js -> Q Developer HTTPS',
    '内置原生二进制帧解析器（彻底摆脱外部依赖）',
    '完整翻译实时流式文本与上下文响应',
  ],
  r3Title: '零登录裁判演示沙盒',
  r3Lines: [
    'src/kiro/demo-mode.js (--demo / npm run demo)',
    '无需登录即完整展示 20 个模型与流式对话测试',
    '只读保护锁禁止在演示中改写宿主配置',
  ],
  footerTitle: '安全性、跨平台可移植性与 Kiro 2026 工程保障',
  footerLine1: '• 零第三方 npm 运行依赖  • 仅绑定 127.0.0.1 本地回环  • 严禁向 Windows 启动目录 / 注册表写入自启',
  footerLine2: '• 纯 ASCII + CRLF 批处理脚本  • 严格键名对齐的中英文双语 UI（深浅双主题 WCAG >= 4.5）  • 附带 SHA256SUMS.txt 校验发行包',
};

fs.mkdirSync(OUT_DIR, { recursive: true });
const enPath = path.join(OUT_DIR, 'architecture_en.svg');
const zhPath = path.join(OUT_DIR, 'architecture_zh.svg');
fs.writeFileSync(enPath, renderArchitectureSvg(EN_COPY), 'utf8');
fs.writeFileSync(zhPath, renderArchitectureSvg(ZH_COPY), 'utf8');
console.log('[generate-arch-svg] Generated:');
console.log(' -', enPath);
console.log(' -', zhPath);
