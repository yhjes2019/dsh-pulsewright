# Pulsewright · DSH 插件

把 Obsidian 库的写作节奏搬进 DeepSeek Harness：侧栏一个入口，12 个页签分四栏（现在 / 时间 / 内容 / 做事），从今天写了几笔，一路看到知识地层、月相日历、年度画像、知识复盘、**下一步**、笔记地图、洞察、速记与原始数据。侧栏底部还有一枚常驻徽标显示今天的脉搏分，点一下直接打开面板。

**v3.0.0 新增**：**下一步**（把全书里悬而未决的问题、开了头没写完的草稿、正在升温的标签捡出来）与 **AI 复盘**（自己带 key 接任何 OpenAI 兼容接口，一键把本周 / 本月数据写成复盘；不配就一直不联网）。

- 只读本机 Markdown，不写库、不改笔记；**默认零外发**——只有你在「数据」页亲手配了 AI 接口并点了按钮，才会把统计摘要发给你指定的服务商（不发正文，除非你勾了「带标题」）
- 零第三方依赖，Host 侧只用 `node:fs` 与 Harness 的 `ctx.webServer` / `ctx.tools`
- 增量扫描：按 `mtime + size` 缓存，470 余篇冷扫约 250 ms，二次约 16 ms
- 有上限：单次最多 5000 篇、单篇超过 1.5 MB 只记元数据、目录深度 ≤ 8、强制重扫最小间隔 3 秒

![今天页](docs/screenshots/today.png)

> **今天**：今天写了几词、新建几篇、改了几篇、脉搏分多少、在桌前坐了多久。

<sub>想发到社媒的话，`docs/social/` 里有裁好的 3:4 与 1:1 版本（1080 宽，各三张）。</sub>

## 其余十一页

| | |
|---|---|
| ![概览](docs/screenshots/board.png) **概览** — 区间走势 · 热力图 · 星期分布 · 目录分布 · 最厚的笔记 | ![洞察](docs/screenshots/insight.png) **洞察** — 健康度四因子，A/B/C/D 分布，最该补的 12 篇 |
| ![知识地层](docs/screenshots/strata.png) **知识地层** — 按目录堆叠的时间切片 | ![月相日历](docs/screenshots/moon.png) **月相日历** — 一个月的写作节奏 |
| ![知识复盘](docs/screenshots/review.png) **知识复盘** — 本周 vs 上周 · 时间回声 · 写作节律 · 周报 | ![笔记地图](docs/screenshots/map.png) **笔记地图** — 标签云 · 断链 · 孤儿 · 目录分布 |
| ![惦记](docs/screenshots/lanes.png) **惦记** — 你自己说要在意的那几条线 | ![年度画像](docs/screenshots/year.png) **年度画像** — 这一年写了多少 |
| ![数据](docs/screenshots/data.png) **数据** — 时段网格 · 标签共现 · 评分公式 | **速记 / 下一步** — 随手记，以及悬而未决、断头草稿、标签流向 |

> 同一个库，另一个宿主：Obsidian 版与 Zotero 版在 [pulsewright](https://github.com/yhjes2019/pulsewright) 与 [pulsewright-zotero](https://github.com/yhjes2019/pulsewright-zotero)（同为 3.0.0）；三端总览在 [pulsewright-suite](https://github.com/yhjes2019/pulsewright-suite)。这里是 **DeepSeek Harness 插件**版，读同一套 Markdown，界面用 Harness 自己的面板与主题变量重画。

## 安装

### 方式一：npm（推荐）

```bash
dsh plugin --profile desktop add dsh-pulsewright
```

profile 名换成你自己的（`desktop` / `web` 等）。装完重启会话，在设置里启用 `Pulsewright`。

### 方式二：本机链接（开发态）

```bash
node -e "console.log('用 plugin_manager 装：install_bundle 传本目录绝对路径')"
```

在 Harness 里用 `plugin_manager` 的 `install_bundle`，`target` 传本目录绝对路径（例如 `D:/Deepseek Harness/projects/dsh-pulsewright`）。它会在 profile 的 `package.json` 里写一行 `"dsh-pulsewright": "link:<本目录>"`，重启会话后在设置里启用 `Pulsewright`（bundle id `pulsewright`）。

### 方式三：手动改 profile

在 `<DSH_PROFILE_DIR>/package.json` 的 `dependencies` 加：

```json
"dsh-pulsewright": "link:D:/Deepseek Harness/projects/dsh-pulsewright"
```

再 `npm install`（或让 Harness 自己装），然后启用 `Pulsewright`。

### 库路径

按以下顺序解析：

1. 环境变量 `PULSEWRIGHT_VAULT`
2. `<DSH_PROFILE_DIR>/pulsewright-data/config.json` 的 `vaultPath`（面板底部「库路径」里可直接改）
3. 默认 `D:\Deepseek Harness\projects\memory\ObsidianVault`

## 面板 · 12 个页签

| 页签 | 看什么 |
|---|---|
| 今天 | 当日词数 / 新建 / 编辑 / 分数，以及当天新建的笔记列表 |
| 惦记 | 最久没碰的笔记，同一目录最多 2 条，避免整库导入后的「同一批逐字稿」刷屏 |
| 概览 | 脉搏分（上限 120）、本周 vs 上周、近半年热力图、区间走势、目录分布、最厚重的笔记 |
| 知识地层 | 近 12 周按周堆叠的词量地层，看节奏是厚是薄 |
| 月相日历 | 近 12 个月的热力格，当月前后可直接翻（稀疏传输，只发有数据的日子） |
| 年度画像 | 12 个月柱状 + 月度均分，当年最早与最晚一天 |
| 知识复盘 | 今日回顾一篇旧笔记（带正文开头）、写作节律卡（30 天会话段与深度日）、里程碑 6 格、近 12 周走势、相似笔记、健康度最差的 10 篇 |
| 下一步 | 三个清单：① 旧笔记里悬着没答案的问题（问号 / TODO / 待查）② 开了头没写完的草稿（1–120 词且超两天）③ 近 30 天对比前 30 天的升温 / 降温标签；另有「问 AI：这周该问自己什么」（需先配 AI） |
| 笔记地图 | 目录分布、孤儿笔记（无入链）、断链（指向不存在的笔记），搜索框连正文一起搜并给命中片段 |
| 洞察 | 写作时段分布（24 小时柱 + 7×24 网格）、常用标签、标签共现、标题近似、健康度 |
| 速记 | 随手记，落 `<DSH_PROFILE_DIR>/pulsewright-data/memos.json`，最多 200 条 |
| 数据 | 原始数字表、扫描设置（分数上限 / 单篇封顶 / 排除目录与字段 / 保留天数 / 惦记阈值 / 打分权重 / 写入子目录 / 备份隐私）、导出 CSV、备份 JSON、分享卡、复制分享文字 |

页签分四栏：**现在**（今天、惦记）· **时间**（概览、知识地层、月相日历、年度画像）· **内容**（知识复盘、下一步、笔记地图、洞察）· **做事**（速记、数据）。`[` / `]` 可直接前后翻页。

区间默认「自动」：按最近一次写作距今的天数，选最小能覆盖的档（7 / 30 / 90 / 365 / 全部）。

单篇字数封顶 4000 词——转写稿、逐字稿这类长文会顶在上限，是刻意的防长尾设计，不是漏算。

「写作时段分布」按**最后编辑时间**统计：多数库的创建时间来自 frontmatter 日期或文件名日期，只有日期没有时刻，会全部落到 00:00。

## HTTP 接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/pulsewright/api/pulse?range=7\|30\|90\|365\|all&force=1` | 聚合数据，`force=1` 跳过缓存重扫（3 秒内重复调用会被节流） |
| POST | `/pulsewright/api/vault` | body 里给 `path`（例如 `D:/ObsidianVault`），必须是含 `.obsidian` 或至少一个 `.md` 的目录，落盘后重扫 |
| POST | `/pulsewright/api/rescan` | 强制重扫一次，返回与 `/api/pulse` 同结构 |
| GET | `/pulsewright/api/memos` | 速记列表 |
| POST | `/pulsewright/api/memos` | body `{ "action": "add\|update\|delete", "id": "...", "text": "..." }` |
| GET | `/pulsewright/api/settings` | 当前扫描设置 + 默认值 |
| POST | `/pulsewright/api/settings` | body `{ "settings": { ... } }`，落盘后清缓存重扫 |
| GET | `/pulsewright/api/day?key=YYYY-MM-DD` | 单日详情（当日新建笔记列表） |
| GET | `/pulsewright/api/search?q=...&limit=30&body=0` | 检索笔记，默认连正文；`body=0` 只搜标题 / 标签 / 路径 |
| POST | `/pulsewright/api/lanes` | body `{ "text": "名称 \| 匹配 \| 每周几次" }`，自定义赛道 |
| GET | `/pulsewright/api/export?kind=csv\|json\|memo\|map\|year\|week[&year=YYYY]` | 导出为文本，前端用 Blob 落盘 |
| GET | `/pulsewright/api/week?offset=0` | 某一周的周报数据（周一起算，空周自动回退一周） |
| GET | `/pulsewright/api/moon?offset=0` | 月相热力，稀疏传输只发有数据的日子 |
| GET | `/pulsewright/api/tag?tag=...` | 某个标签下的笔记 |
| GET | `/pulsewright/api/stamp` | 库版本戳（约 50 字节），前端 20 秒轮询据此判断要不要软刷新 |
| GET/POST | `/pulsewright/api/focus` | 专注会话：读今日实测时长 / 记一条 |
| POST | `/pulsewright/api/scene` | 画风 `pixel\|ink\|mono\|star` |
| POST | `/pulsewright/api/material` | 卡片材质 `frosted\|acrylic` |
| POST | `/pulsewright/api/demo` | 开关示例数据 |
| POST | `/pulsewright/api/newnote` | 在库里新建一篇空笔记（仅在你打开空库引导时出现） |
| GET | `/pulsewright/api/ai` | 读 AI 配置（key 不回传，只给 `hasKey` / `keyTail` / `ready` / `presets`） |
| POST | `/pulsewright/api/ai` | body `{ baseUrl, model, apiKey }` 或 `{ clearKey: true }`；落盘到 `<DSH_PROFILE_DIR>/pulsewright-data/config.json` 的 `ai` 段，`apiKey` 只有服务端能读 |
| POST | `/pulsewright/api/ai/test` | 发一次最小请求探活，返回 `{ ok, ms, model }`，超时 30 s |
| POST | `/pulsewright/api/ai/review` | body `{ period: "week"\|"month", tone: "plain"\|"coach"\|"sharp", withTitles?: boolean }`；把区间统计摘要（词数 / 活跃天 / 标签 / 路径 / 可选标题）作为 prompt 发给已配置接口，返回 `{ ok, text, model, ms, promptTokens?, completionTokens? }` |
| POST | `/pulsewright/api/ai/questions` | 把「下一步」的三个清单交给 AI，返回 3–5 个「这周该问自己的问题」`{ ok, questions: [] }` |
| POST | `/pulsewright/api/ai/save` | body `{ text, model, title? }`；把 AI 复盘写成 Markdown 落到 ≤ 写入子目录（默认 `Pulsewright/`）下，文件名 `Pulsewright-复盘-YYYY-MM-DD-HHmmss.md` |

只接受 loopback 或同源请求；请求体上限 64 KB；错误不回传原始异常信息与解析后的绝对路径。

## 工具

| 工具 | 用途 |
|---|---|
| `writing_pulse` | 当前写作脉搏摘要（均分、活跃天、词数、周对比、最厚笔记），可带 `range` |
| `writing_pulse_day` | 某一天的单日数据，`date` 形如 `2026-11-20` |
| `writing_pulse_search` | 在库里找笔记，标题 / 标签 / 路径 / 正文一起搜，正文命中带片段与命中次数 |
| `writing_pulse_health` | 健康度体检：平均分、A/B/C/D 分布、最该补的 N 篇（词数 / 出链 / 入链 / 多久没动） |
| `writing_pulse_map` | 笔记地图：目录规模、孤儿笔记、断链、久未更新，一眼看出库里哪里漏了 |
| `writing_pulse_think` | 下一步：悬而未决的问题、开了头的草稿、升温 / 降温标签（纯本地统计，不调 AI） |

工具输出只给库名（`basename`）与相对库根的路径，不给绝对路径——这段文本会进模型上下文。

### 斜杠命令

| 命令 | 作用 |
|---|---|
| `/pulse [7\|30\|90\|365\|all]` | 打印区间摘要 |
| `/pulse-memo <一句话>` | 追加一条速记 |
| `/pulse-rescan` | 强制重扫一次 |
| `/pulse-export [csv\|json\|memo\|map\|week]` | 导出对应文本 |
| `/pulse-map` | 打印地图摘要（孤儿 / 断链 / 久未更新） |
| `/pulse-insight` | 打印洞察摘要（健康度分布 / 时段 / 标签） |

## 测试

```bash
npm test              # core 197 + render 53 + routes 135 + tools 40 + think 28
node tests/routes.test.mjs      # 路由 135 项，假 ctx 直驱 handleRequest
node tests/tools.test.mjs       # 6 个 agent 工具 40 项，临时库 + 临时 profile
node tests/think.test.mjs       # 下一步 + AI 配置 / 提示词 / 响应解析 28 项
node tests/settings.smoke.mjs   # 设置真生效的冒烟
npm run snapshot      # 把面板离屏渲染成 D:/Temp/pw-panel.html，可带页签名
```

- `tests/core.test.mjs`：计数、frontmatter（含行内数组 tags）、路径日期抽取、打分、区间选择、整库导入判定、时段直方图、标签共现、标题近似、健康度、周带、月相、惦记、笔记地图、里程碑等纯函数，最后追加一段真库只读校验。
- `tests/render.test.mjs`：自带一套最小 React hooks 运行时，把 `client.js` 真跑一遍（loading → ready），至少跑默认页与概览页两轮，断言两个 slot 注册、12 个页签、字典齐全、无 `undefined` / `NaN` / `[object Object]`、热力图格子数与区间 pill 数量。
- `tests/routes.test.mjs`：用假 ctx 挂上 `apply()`、截获 `webServer.register` 的 handler，直驱 `handleRequest`，覆盖每个接口的 200 / 400 / 404 / 403 分支。
- `tests/settings.smoke.mjs`：改设置后重新扫描，断言单篇封顶、分数上限、排除目录、排除字段、保留天数真的生效。
- `tests/tools.test.mjs`：造一个三篇笔记的临时库（含一处断链、两篇孤儿），断言 6 个工具的参数校验、返回结构、`output.render` 文本，以及空 query 抛错。
- `tests/snapshot.mjs`：同一套垫片把面板序列化成静态 HTML（`node tests/snapshot.mjs board`），用于截图目检排版（Harness Web UI 有 cookie 门，agent 读不到，只能离屏渲染）。

## 许可

MIT © 2026 Luo
