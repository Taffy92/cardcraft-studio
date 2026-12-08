/**
 * Designer-crafted themes, social platform aspect ratios, and viral starter templates
 * for CardCraft Studio (100% client-side, zero-server-cost).
 */

export const FORMATS = [
  { id: "xhs_3_4", label: "小红书 / XHS (3:4)", width: 1080, height: 1440 },
  { id: "linkedin_4_5", label: "LinkedIn Carousel (4:5)", width: 1080, height: 1350 },
  { id: "square_1_1", label: "Instagram / 朋友圈 (1:1)", width: 1080, height: 1080 },
  { id: "wide_16_9", label: "X / Product Hunt (16:9)", width: 1600, height: 900 },
];

export const THEMES = [
  {
    id: "editorial-paper",
    name: "Editorial Paper",
    pro: false,
    bgType: "solid",
    bg: ["#f6f3ec", "#ede7da"],
    cardBg: "#fffdf9",
    cardBorder: "#e2d9c8",
    ink: "#1c1917",
    muted: "#57534e",
    accent: "#b45309",
    accentSoft: "#fef3c7",
    codeBg: "#1c1917",
    codeInk: "#f5f5f4",
    pattern: "dots",
    fontHeading: 'Georgia, "Noto Serif SC", "Songti SC", serif',
    fontBody: '"Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  },
  {
    id: "matcha-botanical",
    name: "Matcha Botanical",
    pro: false,
    bgType: "gradient",
    bg: ["#e6f2ea", "#cde4d5"],
    cardBg: "#ffffff",
    cardBorder: "#c4dccb",
    ink: "#10281b",
    muted: "#426352",
    accent: "#0f5132",
    accentSoft: "#d1fae5",
    codeBg: "#0d2318",
    codeInk: "#e6f7ee",
    pattern: "grid",
    fontHeading: '"Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    fontBody: '"Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  },
  {
    id: "obsidian-dev",
    name: "Obsidian Dev",
    pro: false,
    bgType: "gradient",
    bg: ["#090d16", "#111827"],
    cardBg: "#141b2d",
    cardBorder: "#25314d",
    ink: "#f8fafc",
    muted: "#94a3b8",
    accent: "#38bdf8",
    accentSoft: "#0c2d48",
    codeBg: "#0b1120",
    codeInk: "#e2e8f0",
    pattern: "grid",
    fontHeading: '"Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    fontBody: '"Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  },
  {
    id: "swiss-red",
    name: "Swiss Editorial",
    pro: false,
    bgType: "solid",
    bg: ["#f4f4f5", "#e4e4e7"],
    cardBg: "#ffffff",
    cardBorder: "#d4d4d8",
    ink: "#09090b",
    muted: "#52525b",
    accent: "#dc2626",
    accentSoft: "#fee2e2",
    codeBg: "#18181b",
    codeInk: "#fafafa",
    pattern: "none",
    fontHeading: '"Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif',
    fontBody: '"Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
  {
    id: "warm-sunset",
    name: "Sunset Creator",
    pro: false,
    bgType: "gradient",
    bg: ["#ffedd5", "#fecdd3"],
    cardBg: "rgba(255,255,255,0.94)",
    cardBorder: "#fed7aa",
    ink: "#27130d",
    muted: "#7c4a3a",
    accent: "#ea580c",
    accentSoft: "#ffedd5",
    codeBg: "#27130d",
    codeInk: "#ffedd5",
    pattern: "dots",
    fontHeading: '"Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    fontBody: '"Inter", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  },
  {
    id: "clean-bento",
    name: "Apple Bento",
    pro: false,
    bgType: "gradient",
    bg: ["#eef2ff", "#e0e7ff"],
    cardBg: "#ffffff",
    cardBorder: "#dbeafe",
    ink: "#0f172a",
    muted: "#475569",
    accent: "#2563eb",
    accentSoft: "#dbeafe",
    codeBg: "#0f172a",
    codeInk: "#f1f5f9",
    pattern: "none",
    fontHeading: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
    fontBody: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
  },
  // --- PRO THEMES ---
  {
    id: "midnight-gold",
    name: "Midnight Gold (Pro)",
    pro: true,
    bgType: "gradient",
    bg: ["#0c0a09", "#1c1917"],
    cardBg: "#171412",
    cardBorder: "#44403c",
    ink: "#fafaf9",
    muted: "#a8a29e",
    accent: "#f59e0b",
    accentSoft: "#3b2606",
    codeBg: "#0c0a09",
    codeInk: "#fef3c7",
    pattern: "dots",
    fontHeading: 'Georgia, "Noto Serif SC", serif',
    fontBody: '"Inter", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
  {
    id: "tokyo-neon",
    name: "Tokyo Cyber (Pro)",
    pro: true,
    bgType: "gradient",
    bg: ["#0f0524", "#1e1b4b"],
    cardBg: "#140f33",
    cardBorder: "#4c1d95",
    ink: "#f5f3ff",
    muted: "#c4b5fd",
    accent: "#f43f5e",
    accentSoft: "#4c0519",
    codeBg: "#090418",
    codeInk: "#f5d0fe",
    pattern: "grid",
    fontHeading: '"Inter", "PingFang SC", "Microsoft YaHei", sans-serif',
    fontBody: '"Inter", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
  {
    id: "emerald-terminal",
    name: "Hacker Terminal (Pro)",
    pro: true,
    bgType: "solid",
    bg: ["#030712", "#030712"],
    cardBg: "#0a1219",
    cardBorder: "#14532d",
    ink: "#dcfce7",
    muted: "#86efac",
    accent: "#22c55e",
    accentSoft: "#052e16",
    codeBg: "#02060b",
    codeInk: "#4ade80",
    pattern: "grid",
    fontHeading: 'ui-monospace, "Cascadia Code", Consolas, "Microsoft YaHei", monospace',
    fontBody: 'ui-monospace, "Cascadia Code", Consolas, "Microsoft YaHei", monospace',
  },
  {
    id: "ocean-glass",
    name: "Nordic Ocean (Pro)",
    pro: true,
    bgType: "gradient",
    bg: ["#0c4a6e", "#0f766e"],
    cardBg: "rgba(255,255,255,0.95)",
    cardBorder: "#bae6fd",
    ink: "#082f49",
    muted: "#334155",
    accent: "#0284c7",
    accentSoft: "#e0f2fe",
    codeBg: "#082f49",
    codeInk: "#e0f2fe",
    pattern: "dots",
    fontHeading: '"Inter", "PingFang SC", "Microsoft YaHei", sans-serif',
    fontBody: '"Inter", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
  {
    id: "rose-magazine",
    name: "Vogue Rose (Pro)",
    pro: true,
    bgType: "gradient",
    bg: ["#fff1f2", "#ffe4e6"],
    cardBg: "#ffffff",
    cardBorder: "#fecdd3",
    ink: "#3b0714",
    muted: "#881337",
    accent: "#e11d48",
    accentSoft: "#ffe4e6",
    codeBg: "#3b0714",
    codeInk: "#fff1f2",
    pattern: "none",
    fontHeading: 'Georgia, "Noto Serif SC", serif',
    fontBody: '"Inter", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
  {
    id: "monochrome-ink",
    name: "Monochrome Ink (Pro)",
    pro: true,
    bgType: "solid",
    bg: ["#18181b", "#18181b"],
    cardBg: "#fafafa",
    cardBorder: "#27272a",
    ink: "#09090b",
    muted: "#52525b",
    accent: "#18181b",
    accentSoft: "#e4e4e7",
    codeBg: "#09090b",
    codeInk: "#fafafa",
    pattern: "dots",
    fontHeading: 'Georgia, "Noto Serif SC", serif',
    fontBody: '"Inter", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
];

export const TEMPLATES = {
  xhs_ai: {
    label: "小红书爆款干货 (中文)",
    format: "xhs_3_4",
    theme: "editorial-paper",
    markdown: `[TAG: AI 效率干货]
# 3 分钟把长文变成高赞图文卡片
不用再在 Canva 里一张张手动排版，直接用 Markdown 批量出图。

> 收藏率翻倍的秘密：统一字体、留白比例与清晰视觉层级。

- 100% 浏览器本地渲染，零上传隐私泄露
- 自动按 --- 分页生成多张 3:4 封面与内页
- 一键导出高清 PNG 或多页 PDF

---

[TAG: 为什么有效]
## 爆款图文必须满足的 3 个排版法则

1. **首屏只讲一个核心痛点**：大标题控制在 18 字以内，一眼看懂价值。
2. **每页不超过 4 个要点**：大段文字没人看，用列表和引用框制造呼吸感。
3. **固定底部个人署名**：强化账号辨识度，方便读者顺手点关注。

---

[TAG: 代码与实操]
## 开发者也能直接塞进高亮代码块

\`\`\`js
// 用 --- 分割每一页卡片
const slides = parseMarkdown(text);
exportAllAsPDF(slides, { quality: "4K" });
\`\`\`

> 试试在右侧上传你的产品截图，自动套上 macOS 窗口相框！`,
  },
  linkedin_launch: {
    label: "LinkedIn / X Indie Launch (EN)",
    format: "linkedin_4_5",
    theme: "clean-bento",
    markdown: `[TAG: BUILD IN PUBLIC]
# How We Shipped a Zero-Backend Micro-SaaS in 48 Hours
No AWS bill. No auth headaches. 100% client-side execution.

> The fastest way to validate a creator tool is letting visitors export their first asset in under 15 seconds.

- Instant live preview while typing Markdown
- Multi-page LinkedIn PDF carousel export
- Offline cryptographic license keys for Pro upgrades

---

[TAG: ARCHITECTURE]
## The $0/Month Stack That Scales Infinitely

1. **Static Edge Hosting**: GitHub Pages or Cloudflare Pages ($0/mo).
2. **HTML5 Canvas 2D**: Pixel-accurate 3x retina rendering in the browser.
3. **Offline Checksum Keys**: Sell on Gumroad or LemonSqueezy without running a database.

\`\`\`ts
const valid = verifyProLicense("CCPRO-7F4A-9B2C-E18D");
// Verified locally in 0.1ms — zero server latency
\`\`\``,
  },
  product_hunt: {
    label: "Product Hunt 16:9 Launch Shot",
    format: "wide_16_9",
    theme: "obsidian-dev",
    markdown: `[TAG: PRODUCT HUNT LAUNCH]
# CardCraft Studio — Markdown to Viral Carousels in Seconds
Turn raw notes, code blocks, and product screenshots into 4K social cards & LinkedIn PDFs — 100% locally in your browser.

- 12 Designer Themes (Editorial, Bento, Terminal, Botanical)
- 4 Native Ratios: Xiaohongshu 3:4, LinkedIn 4:5, Square 1:1, Wide 16:9
- Zero Watermark on Free Tier · Zero Account Required`,
  },
};
