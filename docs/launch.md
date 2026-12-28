# 发布文案（3.0.0）

## 一句话

> 「下一步写什么、这周该复盘什么」它替你列出来；接不接 AI，你说了算。

## 主推文（即刻 / V2EX / 少数派）

2.0.0 的 Pulsewright 只回答一个问题：你写了多少。3.0.0 多问一句：**下一步呢？**

**新页签「下一步」**，三条清单：

- **悬而未决**：笔记里以问号结尾的行、带 TODO / 待查 / 待补 的行。点一条直接打开原文。
- **开了头的草稿**：1–120 词、至少两天没动过的那批。
- **主题流向**：近 30 天对比前 30 天，哪些标签在升温、哪些在降温。

顺带多了一个 agent 工具 `writing_pulse_think`：Harness 里的 agent 能直接读这三条清单。

**AI 复盘（可选，自带 key，默认关闭）**

复盘页底部多了一张卡：选周期（这一周 / 近 30 天）、选语气（平实 / 教练 / 尖锐）、要不要带上笔记路径，点一下生成一段复盘。能复制，也能写回库（`Pulsewright/AI复盘-日期.md`）。「下一步」页里还有「问 AI：这周该问自己什么」，给 3 个问题。

任何 OpenAI 兼容的 `/chat/completions` 都能接：DeepSeek、OpenAI、本机 Ollama。Key 只存在本机配置里，接口回给前端只给「有没有 key + 末四位」。发出去的是统计摘要，不发正文。

**没变的**：不配接口就一下都不联网；只读（除非你点写入库）；零第三方依赖，只用 `node:fs`。

**装**

```bash
cd ~/.dsh/profiles/desktop
npm i "github:yhjes2019/dsh-pulsewright"
```

或下 Release 里的 `pulsewright-dsh-3.0.0.zip`，用 `install_bundle` 装进 profile。启用 `dsh-pulsewright`，选到含 `.obsidian` 的库目录。

三端同版本：Obsidian（`yhjes2019/pulsewright`）、Zotero（`yhjes2019/pulsewright-zotero`）、DeepSeek Harness（`yhjes2019/dsh-pulsewright`）；总入口 `yhjes2019/pulsewright-suite`。

---

## 短版（小红书 / 微博，300 字内）

写了两年 Obsidian，2.0 解决「今天写了多少」，3.0 开始回答：**下一步写什么？**

做了个新页签「下一步」，三条清单 👇

📌 悬而未决：笔记里以问号结尾的行、带 TODO / 待查 的行，点一条直接跳过去
📝 开了头的草稿：1–120 词、两天没动过的（我库里 12 篇）
🌡 主题流向：近 30 天对比前 30 天，哪些标签在升温

再加一张「AI 复盘」：选周期、选语气，点一下把这一周复盘写出来。自带 key（DeepSeek / OpenAI / 本机 Ollama 都行），不配接口就不联网、不发正文。

现在 12 个页签，全本地、免费 MIT。
DeepSeek Harness 插件版 → github.com/yhjes2019/dsh-pulsewright

#Obsidian #写作 #知识管理 #DeepSeek

---

## 技术版（GitHub Release / HN）

**Pulsewright 3.0.0 — a read-only writing-pulse panel for DeepSeek Harness, now with a "next" view and optional BYOK AI review**

Reads an Obsidian vault; 12 tabs of writing statistics. Host side stays `node:fs` + `ctx.webServer` + `ctx.tools` only — zero third-party dependencies.

What's new in 3.0.0:

- **`think` view** — open questions (lines ending in `?` / `？`, or matching TODO / 待查 / 待补 …), drafts (1–120 words, untouched ≥ 2 days), tag momentum (last 30 days vs the 30 before).
- **BYOK AI review** — `POST /api/ai/review` builds a stats-only context (no note bodies), calls any OpenAI-compatible `/chat/completions`, and returns a 180–320 char review; three tones (`plain` / `coach` / `sharp`), week or month window, optional note paths. `POST /api/ai/questions` returns three "what should I ask myself" questions. `POST /api/ai/save` writes the review back into `Pulsewright/`.
- **AI config stays local** — stored in `config.json` under `ai`; `GET /api/ai` exposes only `hasKey`, `keyTail` (last 4 chars), `baseUrl`, `model`, `ready`. No key → no outbound request; localhost endpoints (Ollama) work without a key.
- **New agent tool** `writing_pulse_think`; **6 agent tools** and **6 slash commands** in total.
- **5 new HTTP routes**: `GET|POST /api/ai`, `POST /api/ai/test`, `/api/ai/review`, `/api/ai/questions`, `/api/ai/save`.

Tests: 197 core + 53 render + 135 routes + 40 tools + 28 think, all green. No build step, no bundler.

```
git clone https://github.com/yhjes2019/dsh-pulsewright
```

MIT © 2026 Luo

---

---

# 发布文案（2.0.0 存档）

## 一句话

> 你的 Obsidian 库写了多少、什么时候写、哪些笔记在漏——一个只读面板全说完。

## 主推文（即刻 / V2EX / 少数派）

写了两年 Obsidian，最想知道的三件事一直没有答案：

今天到底写了多少？这周比上周是多还是少？哪些笔记写了就再没人碰过？

所以我做了 **Pulsewright**——一个只读的写作脉搏面板。给 DeepSeek Harness 用，读的还是你那个 Obsidian 库。

**它做什么**

11 个页签，从「今天」到「这一年」：

- **今天**：多少词、新建几篇、改了几篇、专注了多久。跟昨天比、跟近七天日均比，涨还是跌一眼看得出。
- **概览**：本周 vs 上周、近半年热力图、区间走势、星期分布、目录规模、最厚的那篇。
- **知识地层**：按月堆叠的面积图，看得见哪几个月在长、哪几个月是空的。
- **月相日历**：一天一个圆，写得多的月圆，空白的月缺。
- **年度画像**：这一年写了多少、最活跃的月份和星期、整库档案。
- **知识复盘**：今日回顾、时间回声（一年前的今天你在写什么）、写作节律、周报 Markdown。
- **笔记地图**：目录分布、孤儿笔记（没有任何入链）、断链、久未更新。
- **洞察**：健康度体检——词数 40 / 出链 20 / 入链 20 / 新鲜度 20，四因子打分，A/B/C/D 分布，最该补的 12 篇直接列出来。

**它不做什么**

- 不改你一个字。全部只读，除非你自己点「写入库」。
- 不联网。零第三方依赖，只用 `node:fs`。
- 不建索引文件、不塞 `.obsidian`、不碰你的目录结构。

**为什么值得装**

同类插件（Molio 453★、dsh-obsidian 62★、dsh-knowledge 31★、memory-eternal 244★）都在做「读写笔记 / 记忆沉淀 / 知识库问答」。**没有一条在做写作统计与可视化**。Pulsewright 只干这一件事。

**装**

```bash
cd ~/.dsh/profiles/desktop
npm i "github:yhjes2019/dsh-pulsewright"
```

然后在 Harness 里启用 `dsh-pulsewright`，面板出现在侧栏。第一次打开会让你选库路径——选到含 `.obsidian` 的那个目录就行。

没装 Harness？[Obsidian 版在这里](https://github.com/yhjes2019/pulsewright)，同一套逻辑，同一份数据。

仓库：https://github.com/yhjes2019/dsh-pulsewright

---

## 短版（小红书 / 微博，300 字内）

写了两年 Obsidian，一直想知道：今天写了多少？这周比上周多还是少？哪些笔记写完就死了？

做了个面板，11 个页签全说完 👇

📊 今天：词数 / 新建 / 修改 / 专注时长，跟昨天和近七天日均比
🔥 概览：本周 vs 上周、半年热力图、星期分布
🌒 月相日历：写得多的月圆，空白的月缺
🧭 笔记地图：孤儿笔记、断链、久未更新
🩺 洞察：四因子健康度打分，最该补的 12 篇直接点名

**只读。** 不改你一个字，不联网，零依赖。
同类插件全在做「读写笔记 / 知识库问答」，**没有一条做写作统计**。

DeepSeek Harness 插件版 → github.com/yhjes2019/dsh-pulsewright
Obsidian 版 → github.com/yhjes2019/pulsewright

#Obsidian #写作 #知识管理 #DeepSeek

---

## 技术版（GitHub Release / HN）

**Pulsewright 2.0.0 — a read-only writing-pulse panel for DeepSeek Harness**

Reads an Obsidian vault, renders 11 tabs of writing statistics. Host side is `node:fs` + `ctx.webServer` + `ctx.tools` only — zero third-party dependencies.

Highlights:

- **Incremental scan** with mtime + size cache, ~250 ms cold on 470 notes, 0 ms warm.
- **Session tracking** via `fs.watch` (recursive, non-persistent), 5-minute merge window, measured vs estimated time labelled separately.
- **Health score** from four factors: words (40) / out-links (20) / in-links (20) / freshness (20), A/B/C/D grading.
- **Link parsing** that ignores wikilinks inside inline code and refuses to span newlines — a stray `[[` no longer swallows the next 40 lines.
- **Live refresh**: `/api/stamp` returns a ~50-byte version stamp, the panel polls every 20 s and soft-reloads only when the vault actually changed.
- **Sidebar footer badge** showing today's pulse score, click to jump to the panel.
- **5 agent tools** (`writing_pulse`, `_day`, `_search`, `_health`, `_map`) and **6 slash commands**.

Tests: 197 core + 52 render + 135 routes + 39 tools, all green. No build step, no bundler.

```
git clone https://github.com/yhjes2019/dsh-pulsewright
```

MIT © 2026 Luo

---

## 配图说明

10 张，全是暗色 2x（渲染原图 2560 宽，仓库里放 1200 宽压缩版，合计 4.4 MB）。每张都带窗口 chrome、编号、标题和一句说明，可以直接拼成图集发；要发大图用 `D:/Temp/poster/<tab>_final.png` 的原图。

| 文件 | 尺寸 | 内容 |
|---|---|---|
| `docs/screenshots/today.png` | 1200×1793 | **01 今天** — 词数 · 新建 · 编辑 · 脉搏分 · 专注时长（首图） |
| `docs/screenshots/board.png` | 1200×1769 | **02 概览** — 区间走势 · 热力图 · 星期分布 · 目录分布 · 最厚的笔记 |
| `docs/screenshots/insight.png` | 1200×1999 | **03 洞察** — 健康度四因子，A/B/C/D 分布，最该补的 12 篇 |
| `docs/screenshots/strata.png` | 1200×1253 | **04 知识地层** — 按目录堆叠的时间切片 |
| `docs/screenshots/moon.png` | 1200×912 | **05 月相日历** — 一个月的写作节奏 |
| `docs/screenshots/review.png` | 1200×3102 | **06 知识复盘** — 本周 vs 上周 · 时间回声 · 写作节律 · 周报 |
| `docs/screenshots/map.png` | 1200×1599 | **07 笔记地图** — 标签云 · 断链 · 孤儿 · 目录分布 |
| `docs/screenshots/lanes.png` | 1200×1133 | **08 惦记** — 你自己说要在意的那几条线 |
| `docs/screenshots/year.png` | 1200×1134 | **09 年度画像** — 这一年写了多少 |
| `docs/screenshots/data.png` | 1200×1543 | **10 数据** — 时段网格 · 标签共现 · 评分公式 |

### 平台版（已裁好，直接用）

`docs/social/` 里是 9 张成套社媒卡，1080 宽原生像素，每张都出竖版与方版两种比例，合计 3.5 MB。版式和长图集一致：**页眉编号 → 大标题 → 面板截图 → 一句说明 → 页脚**，所以三张拼在一起是连贯的一套，不是零散截图。

| 顺序 | 竖版 3:4 | 方版 1:1 | 标题 |
|---|---|---|---|
| 1 | `cover-3x4.png` | `cover-1x1.png` | 封面：Pulsewright 知识脉冲 |
| 2 | `today-3x4.png` | `today-1x1.png` | 一眼看清今天写了多少。 |
| 3 | `insight-3x4.png` | `insight-1x1.png` | 哪几篇该补，它直接说。 |
| 4 | `strata-3x4.png` | `strata-1x1.png` | 把一年，写成地层。 |
| 5 | `moon-3x4.png` | `moon-1x1.png` | 日历长成了月相。 |
| 6 | `review-3x4.png` | `review-1x1.png` | 每周自动一份复盘。 |
| 7 | `map-3x4.png` | `map-1x1.png` | 你的笔记，长成什么形状。 |
| 8 | `data-3x4.png` | `data-1x1.png` | 评分公式，是能解释的。 |
| 9 | `install-3x4.png` | `install-1x1.png` | 装进去，只要一分钟。 |

### 用哪几张

- **小红书**：1→9 全发，竖版；九图上限刚好一套，封面打头。
- **公众号**：`cover-3x4` 做头图，正文里插 `today` / `insight` / `map` 三张竖版。
- **即刻 / 微博 / 朋友圈**：用方版，`today-1x1` 打头，再挂 `insight-1x1` + `review-1x1`。
- **V2EX / 少数派 / HN**：用 `docs/screenshots/` 的长图（`board` + `map` + `data`），技术读者要看清结构，竖版裁切会丢细节。
- **README 首图**：只用 `docs/screenshots/today.png`。

### 尺寸

- 长图集：1200 宽，合计 4.4 MB，单张最大 731 KB。
- 社媒版：1080 宽，9 张 × 2 比例，合计 3.5 MB，单张最大 243 KB。
- 渲染原图：长图 2560 宽在 `D:/Temp/poster/`，社媒卡 1080 宽在 `D:/Temp/social/`（不进仓库）。
