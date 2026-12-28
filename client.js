window.__ModuleLoader__.load({
  id: 'dsh-pulsewright',
  factory: function (require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'pulsewright';
    const API = '/pulsewright/api';

    const zh = {
      'title': 'Pulsewright',
      'subtitle': '你的知识，有自己的脉搏',
      'range.7': '近 7 天',
      'range.30': '近 30 天',
      'range.90': '近 90 天',
      'range.365': '近一年',
      'range.all': '全部',
      'auto': '自动',
      'autoOn': '按最近写作自动选区间',
      'backToAuto': '回到自动',
      'refresh': '重扫',
      'scanning': '正在扫描…',
      'loading': '正在读库…',
      'failed': '读库失败',
      'retry': '重试',
      'score': '脉搏',
      'of': '/ {n}',
      'words': '词',
      'notes': '篇',
      'active': '活跃',
      'days': '天',
      'streak': '连续',
      'best': '最长',
      'thisWeek': '本周',
      'lastWeek': '上周',
      'weekWords': '本周词量',
      'vs': '对比上周',
      'heat': '近半年',
      'heatHint': '每格一天，颜色越深写得越多',
      'trend': '区间走势',
      'trendHint': '超长区间按周合并',
      'trendDays': '近 {n} 天',
      'weekdayT': '星期分布',
      'weekdayHint': '把区间内的分按星期几堆起来，看你是周中猛还是周末猛。',
      'wdPeak': '最猛的是{d} · 累计 {n} 分',
      'top': '最厚重的笔记',
      'topHint': '按正文词数，点一行复制路径',
      'dirs': '目录分布',
      'recent': '最近改动',
      'more': '还有 {n} 项',
      'files': '{n} 篇',
      'scanMs': '扫描 {n} ms',
      'filesT': '库内笔记',
      'scanMsT': '扫描耗时',
      'truncatedT': '达到文件上限',
      'tooBigT': '超大跳过',
      'yesT': '是',
      'lanesHint': '按最久没碰的顺序排；词数多、放得久的更值得回看。',
      'noT': '否',
      'localOnly': '只在本机读文件，不外发任何数据',
      'kbdHint': '[ ] 换页 · , . 换区间',
      'settings': '库路径',
      'settingsHint': '填 Obsidian 库的根目录，留空用默认值',
      'save': '保存并重扫',
      'saved': '已切换',
      'copied': '路径已复制',
      'noData': '这个区间没有记录',
      'noNotes': '还没有笔记',
      'emptyVault': '这个库里还没有 Markdown 笔记',
      sceneT: '画风',
      'scene.pixel': '像素', 'scene.ink': '水墨', 'scene.mono': '单色', 'scene.star': '星空',
      sceneHint: '点一下换一种配色，只改观感，不重扫、不写文件',
      matHint: '点一下换卡片质感：毛玻璃透出底色，亚克力更厚更亮',
      'mat.frosted': '毛玻璃',
      'mat.acrylic': '亚克力',
      welcomeT: '先跑起来，只要三步',
      welcomeS1: '写点什么', welcomeD1: '新建一篇笔记，哪怕只有一行。',
      welcomeS2: '回来看一眼', welcomeD2: '这里会记下今天写了多少词、动了哪几篇。',
      welcomeS3: '攒够几天', welcomeD3: '概览、知识地层、月相日历会自己长出来。',
      welcomeHint: '还没有扫到笔记。写一篇之后点右上角「重扫」，或者直接检查下面的路径。',
      welcomeFixT: '如果你明明有笔记',
      welcomeFix: '去「数据」页检查扫描设置里的排除目录和排除 frontmatter 字段：默认会跳过 .obsidian、.trash、templates，路径多写一个字就整片跳过。',
      'pickVault': '换个库',
      demoOn: '先看看示例数据',
      demoOff: '退出示例',
      demoBadge: '示例数据',
      demoHint: '用一份 90 天的假数据把面板跑起来。只改这一份配置，不碰你的库。',
      newNote: '新建一篇笔记',
      newNoteHint: '在库根建一个空笔记，之后可以在 Obsidian 里改名或移动。',
      newNoteDone: '已新建',
      'grade.0': '刚起步',
      'grade.1': '有节奏',
      'grade.2': '稳步',
      'grade.3': '厚重',
      'grade.4': '高产',
      'path': '路径',
      'wordsShort': '词',
      'footPulse': '脉冲 {n}',
      'footNone': '脉冲 —',
      'footTip': '今天的脉搏分，点开看详情',
    };

    const en = {
      'title': 'Pulsewright',
      'subtitle': 'Your notes, with a pulse',
      'range.7': '7 days',
      'range.30': '30 days',
      'range.90': '90 days',
      'range.365': '1 year',
      'range.all': 'All',
      'auto': 'Auto',
      'autoOn': 'Pick the window from your latest activity',
      'backToAuto': 'Back to auto',
      'refresh': 'Rescan',
      'scanning': 'Scanning…',
      'loading': 'Reading vault…',
      'failed': 'Could not read the vault',
      'retry': 'Retry',
      'score': 'Pulse',
      'of': '/ {n}',
      'words': 'words',
      'notes': 'notes',
      'active': 'active',
      'days': 'days',
      'streak': 'streak',
      'best': 'best',
      'thisWeek': 'This week',
      'lastWeek': 'Last week',
      'weekWords': 'Words this week',
      'vs': 'vs last week',
      'heat': 'Last six months',
      'heatHint': 'One cell per day, darker means more',
      'trend': 'Trend',
      'trendHint': 'Long windows are grouped by week',
      'trendDays': 'last {n} days',
      'weekdayT': 'By weekday',
      'weekdayHint': 'Score summed per weekday: midweek or weekend?',
      'wdPeak': 'Peak: {d} · {n} pts',
      'top': 'Heaviest notes',
      'topHint': 'By body word count, click to copy the path',
      'dirs': 'Folders',
      'recent': 'Recently touched',
      'more': '+{n} more',
      'files': '{n} files',
      'scanMs': 'scan {n} ms',
      'filesT': 'Notes in vault',
      'scanMsT': 'Scan time',
      'truncatedT': 'Hit file cap',
      'tooBigT': 'Skipped (too big)',
      'yesT': 'yes',
      'lanesHint': 'Oldest first — long notes left untouched are worth a re-read.',
      'noT': 'no',
      'localOnly': 'Reads local files only, sends nothing out',
      'kbdHint': '[ ] pages · , . ranges',
      'settings': 'Vault path',
      'settingsHint': 'Root folder of your Obsidian vault, empty for the default',
      'save': 'Save and rescan',
      'saved': 'Switched',
      'copied': 'Path copied',
      'noData': 'No writing in this window',
      'noNotes': 'No notes yet',
      'emptyVault': 'No Markdown notes in this vault yet',
      sceneT: 'Skin',
      'scene.pixel': 'Pixel', 'scene.ink': 'Ink', 'scene.mono': 'Mono', 'scene.star': 'Star',
      sceneHint: 'One click cycles the palette. Looks only: no rescan, nothing written.',
      matHint: 'One click cycles the card material: frosted lets the base through, acrylic is thicker and brighter.',
      'mat.frosted': 'Frosted',
      'mat.acrylic': 'Acrylic',
      welcomeT: 'Three steps to get going',
      welcomeS1: 'Write something', welcomeD1: 'Create a note, even a single line is enough.',
      welcomeS2: 'Come back', welcomeD2: 'This page records how much you wrote today and which notes moved.',
      welcomeS3: 'Give it a few days', welcomeD3: 'Overview, strata and the moon calendar grow on their own.',
      welcomeHint: 'No notes scanned yet. Write one, hit Rescan at the top right, or check the path below.',
      welcomeFixT: 'If you do have notes',
      welcomeFix: 'Open the Data tab and check excluded folders and excluded frontmatter keys: .obsidian, .trash and templates are skipped by default, and one extra character in a path skips the whole tree.',
      pickVault: 'Pick another vault',
      demoOn: 'Show sample data',
      demoOff: 'Exit sample',
      demoBadge: 'Sample data',
      demoHint: 'Runs the panel on 90 days of fake data. Only this config changes; your vault is untouched.',
      newNote: 'New note',
      newNoteHint: 'Creates an empty note at the vault root; rename or move it in Obsidian afterwards.',
      newNoteDone: 'Created',
      'grade.0': 'waking up',
      'grade.1': 'finding rhythm',
      'grade.2': 'steady',
      'grade.3': 'substantial',
      'grade.4': 'prolific',
      'path': 'Path',
      'wordsShort': 'w',
      'footPulse': 'Pulse {n}',
      'footNone': 'Pulse —',
      'footTip': "Today's pulse score — click to open",
    };

// ---- v1.2.0 多视图补充词条（11 页签 / 地层 / 月相 / 年报 / 复盘 / 地图 / 洞察 / 速记 / 数据）
    Object.assign(zh, {
      tabToday: '今天', tabLanes: '惦记', tabBoard: '概览', tabStrata: '知识地层',
      tabMoon: '月相日历', tabYear: '年度画像', tabReview: '知识复盘', tabMap: '笔记地图',
      tabInsight: '洞察', tabThink: '下一步', tabMemo: '速记', tabData: '数据',
      grpNow: '现在', grpTime: '时间', grpContent: '内容', grpDo: '做事',
      grpHintNow: '最近怎么样', grpHintTime: '换个尺度看', grpHintContent: '库里有什么', grpHintDo: '记点什么',
      dataHint: '把这次扫描导出成 CSV、JSON 备份或分享卡，文件直接落在浏览器下载目录。',
      todayLead: '今天写了什么一目了然。点任意一行可复制它的相对路径。',
      todayNotes: '今日新建', noToday: '今天还没有新笔记。',
      newNotes: '新建', editCount: '编辑', daysAgo: '天前',
      staleT: '久未动', freshT: '近期',
      months: '月', monthAvg: '日均', weekBands: '近 12 周',
      weeksT: '近 12 周走势', weeksHint: '按周统计词量，看节奏有没有掉。',
      weekPrev: '‹ 上一周', weekNext: '下一周 ›', weekNow: '本周', weekBack: '回到本周',
      weekCmpT: '本周 vs 上周', weekMdT: '周复盘',
      weekMdHint: '按周生成的 Markdown，可以直接贴进笔记。',
      weekCopy: '复制 Markdown', weekCopyDone: '复盘已复制',
      weekCard: '导出周报图', weekCardHint: '1080×1440 的 SVG，直接发出去。',
      writeVault: '写入库',
      writeDone: '已写入 {path}',
      writeHint: '写进库里的 Pulsewright/ 目录，Obsidian 里直接能看到。',
      weekFlat: '与上周持平', weekUp: '比上周多 {v}', weekDown: '比上周少 {v}',
      weekWords: '词数', weekNotesAdded: '新建笔记', weekLinks: '内链', weekActiveDays: '活跃天数',
      similarHint: '标题高度重合的笔记，可能是同一件事写了两次。',
      orphan: '孤岛', breaks: '断链', healthT: '健康度',
      healthHint: '分数越低越该补：太短 / 太长 / 无链接 / 无标签。',
      orphanHint: '没有任何入链的笔记。分数按四因子算：词数 / 出链 / 入链 / 新鲜度。',
      issues: '问题', 'issues.too-short': '太短', 'issues.too-long': '太长',
      'issues.no-tag': '无标签',
      healthAvg: '平均健康度', healthGradeA: 'A 级', healthGradeB: 'B 级',
      healthGradeC: 'C 级', healthGradeD: 'D 级',
      healthNeed: '需关注', healthNeedHint: 'C 级 + D 级，分数越低越该补。',
      healthDup: '近似重复',
      healthBreakdown: '健康度分布', healthBreakdownHint: '四因子：词数 40 / 出链 20 / 入链 20 / 新鲜度 20。',
      healthFix: '最该补的', healthFixHint: '按分数从低到高；点一行复制路径。',
      healthMeta: '{w} 词 · {l} 链 · {i} 入链 · {d} 天未动',
      tagNotesT: '该标签下的笔记', tagNotesHint: '按词数从多到少。点一行复制路径，再点同一标签取消选中。',
      tagNotesEmpty: '这个标签下没有笔记。',
      tagPicked: '已选标签',
      similar: '相似笔记', tags: '标签', pairs: '标签共现',
      strataL0: '新增词数', strataL1: '新建笔记', strataL2: '内链', strataL3: '修订',
      strataSum: '这 {n} 周累计堆了 {v} 个知识单元。层越厚，那一周越用力。',
      strataNote: '四层各自按自身最大值归一化后再堆叠，否则词数会把另外三层压成一条线。',
      hours: '写作时段分布', hourHint: '按笔记最后编辑的小时统计，看你一天里什么时候最写得动。',
      addMemo: '写一条速记…', memoHint: '只存本地，不上传。',
      memoEmpty: '还没有速记。', del: '删除', saveT: '保存',
      totalWords: '累计词量', totalNotes: '总篇数', activeDays: '活跃天', avgDaily: '日均词量',
      firstDay: '第一篇', bestDay: '最佳一天', streakBest: '最长连续',
      clickCopy: '点击复制路径', copyJson: '复制 JSON', copiedJson: '已复制 JSON',
      moonHint: '月相由当天日期真实计算，亮度＝当天产出强度。越接近满月，那天越用力。',
      moonPrev: '‹ 上月', moonNow: '本月', moonNext: '下月 ›',
      yearHint: '按月汇总，看一年的写作节奏。',
      reviewHint: '里程碑，以及最该补的 10 篇。', mapHint: '孤岛＝没有任何入链；断链＝指向不存在的笔记。',
    });

    Object.assign(en, {
      tabToday: 'Today', tabLanes: 'Pending', tabBoard: 'Board', tabStrata: 'Strata',
      tabMoon: 'Moon', tabYear: 'Year', tabReview: 'Review', tabMap: 'Map',
      tabInsight: 'Insight', tabThink: 'Next', tabMemo: 'Memos', tabData: 'Data',
      grpNow: 'Now', grpTime: 'Time', grpContent: 'Content', grpDo: 'Do',
      grpHintNow: 'How it is going', grpHintTime: 'Another scale', grpHintContent: 'What is inside', grpHintDo: 'Write something',
      dataHint: 'Export this scan as CSV, a JSON backup or a share card straight into your download folder.',
      todayLead: 'What got written today. Click any row to copy its relative path.',
      todayNotes: 'Created today', noToday: 'Nothing new today.',
      newNotes: 'New',
      editCount: 'Edited',
      daysAgo: 'd ago',
      staleT: 'stale',
      freshT: 'recent',
      months: 'm',
      monthAvg: 'avg',
      weekBands: 'Last 12 weeks',
      weeksT: 'Last 12 weeks',
      weeksHint: 'Weekly word count — whether the rhythm holds.',
      weekPrev: '‹ Previous', weekNext: 'Next ›', weekNow: 'This week', weekBack: 'Back to this week',
      weekCmpT: 'This week vs last', weekMdT: 'Weekly review',
      weekMdHint: 'Markdown for the week — paste it straight into a note.',
      weekCopy: 'Copy Markdown', weekCopyDone: 'Review copied',
      weekCard: 'Export week card', weekCardHint: 'A 1080×1440 SVG, ready to post.',
      writeVault: 'Write to vault',
      writeDone: 'Written to {path}',
      writeHint: 'Goes into Pulsewright/ inside the vault, visible in Obsidian right away.',
      weekFlat: 'level with last week', weekUp: '{v} more than last week', weekDown: '{v} fewer than last week',
      weekWords: 'Words', weekNotesAdded: 'New notes', weekLinks: 'Links', weekActiveDays: 'Active days',
      similarHint: 'Near-identical titles — possibly the same idea written twice.',
      orphan: 'Orphans',
      breaks: 'Broken',
      healthT: 'Note health',
      healthHint: 'Lower is worse: too short / too long / no link / no tag.',
      'orphanHint': 'No note links in. The score uses four factors: words, out-links, in-links, freshness.',
      issues: 'Issues',
      'issues.too-short': 'short',
      'issues.too-long': 'long',
      'issues.no-link': 'no link',
      'issues.no-tag': 'no tag',
      healthAvg: 'Average health',
      healthGradeA: 'Grade A',
      healthGradeB: 'Grade B',
      healthGradeC: 'Grade C',
      healthGradeD: 'Grade D',
      healthNeed: 'Needs work', healthDup: 'Near-dupes',
      healthNeedHint: 'Grades C + D, lowest score first.',
      healthBreakdown: 'Health breakdown',
      healthBreakdownHint: 'Four factors: words 40 / outlinks 20 / inlinks 20 / freshness 20.',
      healthFix: 'Fix first',
      healthFixHint: 'Sorted by score, lowest first. Click a row to copy its path.',
      healthMeta: '{w} words · {l} links · {i} inlinks · {d} days idle',
      tagNotesT: 'Notes with this tag',
      tagNotesHint: 'Most words first. Click a row to copy its path; click the same tag again to clear.',
      tagNotesEmpty: 'No note carries this tag.',
      tagPicked: 'Tag',
      similar: 'Similar notes',
      tags: 'Tags',
      pairs: 'Tag pairs',
      strataL0: 'Words added', strataL1: 'Notes created', strataL2: 'Internal links', strataL3: 'Revisions',
      strataSum: '{v} knowledge units piled up over {n} weeks. Thicker band, harder week.',
      strataNote: 'Each layer is normalised to its own max before stacking — otherwise words flatten the other three.',
      hours: 'Writing hours',
      hourHint: 'Notes by last-edited hour — when you actually get writing done.',
      addMemo: 'Write a memo…',
      memoHint: 'Stored locally only. Nothing leaves this machine.',
      memoEmpty: 'No memos yet.',
      del: 'Delete',
      saveT: 'Save',
      totalWords: 'Total words',
      totalNotes: 'Notes',
      activeDays: 'Active days',
      avgDaily: 'Words / active day',
      firstDay: 'First note',
      bestDay: 'Best day',
      streakBest: 'Longest streak',
      clickCopy: 'Click a row to copy its path',
      copyJson: 'Copy JSON',
      copiedJson: 'JSON copied',
      moonHint: 'The phase is the real lunar phase for that date; brightness is that day’s output.',
      moonPrev: '‹ Prev', moonNow: 'This month', moonNext: 'Next ›',
      yearHint: 'Month by month, the rhythm of one year.',
      reviewHint: 'Milestones plus the 10 notes most worth fixing.',
      mapHint: 'Orphan = nothing links in; broken = links to a note that does not exist.',
    });

    Object.assign(zh, {
      setT: '扫描设置', setHint: '改完立刻按新设置重扫。默认值等于旧版写死的数字。',
      setScoreCap: '单日分数上限', setWords: '单篇最多计入词数', setStale: '「久未更新」天数',
      setRetention: '日历史保留天数（0 = 永久）', setSessionGap: '编辑会话间隔（分钟）',
      setExclFolders: '排除目录', setExclFm: '排除 frontmatter 字段',
      setWeights: '计分权重', wWords: '每多少词 1 分', wNote: '每篇新建', wLink: '每条链接', wRev: '每次修订',
      setSave: '保存并重扫', setSaved: '设置已保存', setFailed: '设置保存失败',
      setExclHint: '逗号分隔。目录按整段名匹配（07 不会误伤 071_xxx）；字段值 false / 0 / no 不算排除。',
      setPrivT: '分享与备份',
      setExportSettings: '备份 JSON 里带上设置项',
      setBackupMemos: '备份里带上速记正文',
      setPrivHint: '两项默认都关。设置项含你的目录名与权重，速记可能含私人内容。',
      setDataFolder: '写入库的子目录',
      setDataFolderHint: '导出、周报、速记都写到库里的这个目录；扫描会自动跳过它。',
      setTrackLive: '用文件系统事件记录真实专注时长',
      setTrackLiveHint: '关掉后不再监听文件保存，专注时长退回按字数估算。',
    });

    Object.assign(zh, {
      searchNotes: '找笔记',
      searchPh: '标题、路径或标签…',
      searchEmpty: '没有匹配的笔记。',
      searchHint: '标题、标签、路径、正文都搜，命中处给出上下文片段。',
      reviewPick: '今日回顾',
      reviewPickHint: '从久未翻动的长笔记里挑一篇，同一天内固定。',
      reviewPickLead: '已经 {n} 天没碰过，{w} 词。',
      reviewPickPool: '候选池 {n} 篇',
      reviewPickEmpty: '没有久未翻动的长笔记，库还新鲜。',
      echoT: '时间回声',
      echoHint: '去年、上个月、三年前的这个时候，你在写什么。',
      echoEmpty: '库还不够老，攒不出回声。',
      echoOffset: '差 {n} 天',
      echoLead: '{w} 词',
      'hint.today': '今天写了多少、比昨天多还是少，一眼看完。',
      'hint.lanes': '你自己说要在意的那几件事，横着看是时间，缺一块就是那几天没碰。',
      'hint.board': '每格一天，颜色越深写得越多；点一格看那天写了什么。',
      'hint.strata': '按月堆起来看，哪几个月厚、哪几个月薄。',
      'hint.moon': '一天一个月亮：形状是真的月相，亮度是那天写了多少。满月就是最猛的那天。',
      'hint.year': '这一年的总账：写了多少、最猛是哪个月、哪一天。',
      'hint.review': '回头看的地方：挑一篇久未翻动的，再给你去年的回声。',
      'hint.map': '目录分布、孤儿笔记、断掉的链接，全库结构一屏看完。',
      'hint.insight': '你在什么时段写、哪些标签最重、哪些标题写重了。',
      'hint.memo': '随手记一句，不落进笔记库，但会留在这里。',
      'hint.data': '所有原始数字、扫描设置和导出入口。',
      rhythmT: '写作节律',
      rhythmHint: '按改动时间把同一天的笔记聚成写作段，间隔超过 {gap} 分钟算新一段。',
      rhythmDays: '有写作', rhythmSessions: '段数', rhythmMinutes: '分钟',
      rhythmDeep: '深度日', rhythmBest: '最长一段',
      rhythmEmpty: '近 30 天没有可统计的改动。',
      minutesUnit: '分钟',
      snippetHit: '正文命中',
      gridT: '时段网格',
      gridHint: '横轴一天 24 小时，纵轴周一到周日。格子里越亮，那个时段改动的词越多。',
      gridPeak: '最集中的时段',
      gridEmpty: '还没有足够的时间分布。',
      hourUnit: '点',
      tagCloud: '标签云',
      tagHint: '字号越大出现越多；点一个标签列出它的笔记。',
      stale: '久未更新',
      linksRev: '内链 / 修订',
      focusTime: '投入时间',
      staleHint: '超过 90 天没动的笔记，最旧的排前面。',
      exportMap: '导出地图',
      mapCopy: '复制 Markdown',
      mapCopyDone: '地图 Markdown 已复制',
      laneCancel: '取消',
      exportWeek: '导出本周',
      exportYear: '导出年报',
      exportCsv: '导出 CSV',
      exportBackup: '备份 JSON',
      exportMemo: '导出速记',
      memoCapWarn: '已存 {n} 条，到上限 {cap} 条了；再存会挤掉最旧的。',
      rebuild: '重建索引',
      kpiTotal: '累计贡献分', kpiNotes: '已索引', kpiDays: '有记录的天数',
      kpiScanned: '上次扫描', kpiScanMs: '扫描耗时',
      justNow: '刚刚', minAgo: '{n} 分钟前', hourAgo: '{n} 小时前', dayAgo: '{n} 天前',
      exported: '已导出 {name}',
      laneCustom: '自定义赛道',
      laneEditorHint: '一行一条：名称 | 匹配 | 每周几次。匹配支持 tag: / folder: / path: / title:，逗号分隔取或；0 表示只看上次动过几天前。',
      lanePlaceholder: '钢琴 | folder:钢琴 | 3',
      laneSave: '保存赛道',
      laneEditT: '你在意哪几件事',
      laneEditHint: '只有你自己知道',
      laneEditBtn: '改这几条',
      laneEmpty: '还没设置自定义赛道。',
      laneBehind: '落后',
      laneOnTime: '正常',
      laneAdviceHint: '最该提一句的',
      laneSnooze: '记一笔推迟',
      laneSnoozed: '已记下',
      laneSeriesHint: '最近 12 周 · 一格一天，有记录的那天填实',
      laneSuggest: '给你几个起点',
      laneSuggestHint: '从目录和标签里挑的，点一下填进上面的编辑框，改完记得保存。',
      laneQuiet: '安静',
      laneNone: '还没动过',
      laneUse: '用这条',
      heatMetric: '看什么',
      metricWords: '词数',
      metricNotes: '篇数',
      metricLinks: '内链',
      metricRevisions: '修订',
      metricScore: '贡献分',
      notesShort: '篇',
      yearPick: '年份',
      topMonth: '最活跃的月',
      topWeekday: '最活跃的星期',
      yearPortrait: '这一年',
      yearPortraitBody: '这一年你在库里留下 {words} 个词、新建了 {notes} 篇笔记，累计 {score} 分。最用力的是 {month}，最常在 {weekday} 动笔。',
      yearBest: '单日最高 {day}（{score} 分）',
      libFacts: '库档案',
      libFirst: '第一次动笔',
      libFirstSub: '{n} 天有产出',
      libAvg: '平均每天',
      libAvgSub: '词',
      libNotes: '笔记总数',
      libNotesSub: '篇',
      libLongest: '最长的一篇',
      yearScore: '年度贡献分',
      yearScoreSub: '活跃 {n} 天',
      laneLast: '最后一次',
      laneWeeks12: '12 周前',
      laneWeeks6: '6 周前',
      laneToday: '今天',
  todayAvg7: '近七天日均',
  todayYest: '昨天',
  todayWeek: '最近七天',
  todayTouched: '今天改过的旧笔记',
  formulaNotes: '新建',
  formulaLinks: '内链',
  formulaRev: '修订',
  formulaT: '贡献分怎么算',
  formulaHint: '这四项就是全部输入，改权重会立刻改变每一天的分。',
  formulaSrc: '数据来源：frontmatter 里的 created 算「新建」，文件 mtime 算「修订」，单篇最多计 maxWordsPerNote 个词——超长的逐字稿不会把某一天灌成满分。',
  formulaCap: '单日上限 {n} 分，避免一天写成满分之后整条曲线被压平。',
  todayNoTouched: '今天只写了新的，没回头改旧的。',
  todayCardWhy: '今天翻这一篇',
  todayCardCopy: '复制路径',
  todayCardSnooze: '先放着',
  todayCardReset: '全部恢复',
  todayCardSnoozed: '今天放下了 {n} 篇 · 恢复',
  recapLast: '上周',
  recapBefore: '前一周',
  recapUp: '比前一周多',
  recapDown: '比前一周少',
  recapFlat: '与前一周持平',
  todayWeekCard: '复制周报文字',
  todayWeekHint: '一周七天的词数，纯文本，粘哪都行',
  focus: '专注',
  focusMeasured: '实测',
  focusEstimated: '估算',
  focusHint: '有文件系统事件的日子用实测时长，其余按词数估。这个数只说明「有人改过 .md」，不等于人一直坐在那儿。',
  durSec: '秒',
  durMin: '分钟',
  durHour: '小时',
  todayVs: '比昨天',
  todayVsUp: '词',
  todayVsDown: '词',
      memoSearch: '搜索速记',
      memoSearchPh: '按文字筛…',
      memoNoHit: '没有匹配的速记。',
      memoEdit: '编辑',
      memoSaveEdit: '保存',
      memoCancel: '取消',
      dayTitle: '当天详情',
      dayCreated: '当天新建',
      dayEdited: '当天改过',
      dayClose: '关闭',
      dayClickHint: '点格子看当天详情',
      dayDecompT: '这一天怎么攒出来的',
      dayDecompHint: '四项按当前权重折算成分，改权重这里会跟着变。',
      shareCard: '分享卡 SVG',
      shareText: '复制分享文案',
      shareCopied: '分享文案已复制',
    });
    Object.assign(en, {
      setT: 'Scan settings', setHint: 'Saved settings take effect on the next scan. Defaults equal the old hard-coded numbers.',
      setScoreCap: 'Daily score cap', setWords: 'Words counted per note', setStale: 'Stale after (days)',
      setRetention: 'Keep daily history (0 = forever)', setSessionGap: 'Session gap (minutes)',
      setExclFolders: 'Excluded folders', setExclFm: 'Excluded frontmatter fields',
      setWeights: 'Score weights', wWords: 'Words per point', wNote: 'Per new note', wLink: 'Per link', wRev: 'Per revision',
      setSave: 'Save and rescan', setSaved: 'Settings saved', setFailed: 'Could not save settings',
      setExclHint: 'Comma separated. Folders match whole segments (07 will not hit 071_x); a field value of false / 0 / no does not exclude.',
      setPrivT: 'Sharing and backup',
      setExportSettings: 'Include settings in the JSON backup',
      setBackupMemos: 'Include memo text in the backup',
      setPrivHint: 'Both are off by default. Settings carry your folder names and weights; memos may hold private text.',
      setDataFolder: 'Subfolder inside the vault',
      setDataFolderHint: 'Exports, weekly reports and memos go here; the scan skips it automatically.',
      setTrackLive: 'Record real focus time from file events',
      setTrackLiveHint: 'Turned off, file saves are no longer watched and focus time falls back to a word estimate.',
    });

    Object.assign(en, {
      searchNotes: 'Find a note',
      searchPh: 'Title, path or tag…',
      searchEmpty: 'No matching notes.',
      searchHint: 'Searches title, tags, path and body, with a snippet around each hit.',
      reviewPick: 'Today\'s pick',
      reviewPickHint: 'One long note you have not touched in a while, fixed for the day.',
      reviewPickLead: 'Untouched for {n} days, {w} words.',
      reviewPickPool: '{n} candidates',
      reviewPickEmpty: 'No long note has gone stale yet.',
      echoT: 'Echoes',
      echoHint: 'What you were writing a year, a month, three years ago.',
      echoEmpty: 'Not old enough to echo yet.',
      echoOffset: '{n} d off',
      echoLead: '{w} words',
      'hint.today': 'How much you wrote today, and whether it beats yesterday.',
      'hint.lanes': 'The things you said you care about, laid out as time. A gap is a day you skipped.',
      'hint.board': 'One cell per day, darker means more written. Click a cell to see that day.',
      'hint.strata': 'Stacked by month: which months were thick, which were thin.',
      'hint.moon': 'One moon per day: the shape is the real lunar phase, the brightness is how much you wrote.',
      'hint.year': 'The year in totals: how much, which month, which day.',
      'hint.review': 'Where you look back: a stale note, and what you wrote a year ago.',
      'hint.map': 'Folders, orphans and broken links — the whole shape in one screen.',
      'hint.insight': 'When you write, which tags weigh most, which titles repeat.',
      'hint.memo': 'A line for yourself. Stays here, not in the vault.',
      'hint.data': 'Every raw number, the scan settings, and the exports.',
      rhythmT: 'Writing rhythm',
      rhythmHint: 'Groups edits on the same day into sessions; a gap over {gap} min starts a new one.',
      rhythmDays: 'Active days', rhythmSessions: 'Sessions', rhythmMinutes: 'Minutes',
      rhythmDeep: 'Deep days', rhythmBest: 'Longest session',
      rhythmEmpty: 'Nothing measurable in the last 30 days.',
      minutesUnit: 'min',
      snippetHit: 'Body hit',
      gridT: 'Hour grid',
      gridHint: 'Hours across, Monday to Sunday down. Brighter means more words edited in that slot.',
      gridPeak: 'Peak slot',
      gridEmpty: 'Not enough timestamp spread yet.',
      hourUnit: 'h',
      tagCloud: 'Tag cloud',
      tagHint: 'Bigger means more notes; click a tag to list them.',
      stale: 'Stale notes',
      linksRev: 'Links / revs',
      focusTime: 'Time spent',
      staleHint: 'Untouched for 90+ days, oldest first.',
      exportMap: 'Export map',
      mapCopy: 'Copy Markdown',
      mapCopyDone: 'Map Markdown copied',
      laneCancel: 'Cancel',
      exportWeek: 'Export week',
      exportYear: 'Export year',
      exportCsv: 'Export CSV',
      exportBackup: 'Backup JSON',
      exportMemo: 'Export memos',
      memoCapWarn: '{n} saved, at the cap of {cap}; a new one pushes out the oldest.',
      rebuild: 'Rebuild index',
      kpiTotal: 'Total score', kpiNotes: 'Indexed', kpiDays: 'Days with writing',
      kpiScanned: 'Last scan', kpiScanMs: 'Scan took',
      justNow: 'just now', minAgo: '{n} min ago', hourAgo: '{n} h ago', dayAgo: '{n} d ago',
      exported: 'Exported {name}',
      laneCustom: 'Custom lanes',
      laneEditorHint: 'One per line: name | match | times per week. Match takes tag: / folder: / path: / title:, comma for OR; 0 means only show the last touch.',
      lanePlaceholder: 'Piano | folder:Piano | 3',
      laneSave: 'Save lanes',
      laneEditT: 'What you care about',
      laneEditHint: 'Only you know',
      laneEditBtn: 'Edit these',
      laneEmpty: 'No custom lanes yet.',
      laneBehind: 'Behind',
      laneOnTime: 'On track',
      laneAdviceHint: 'Worth a word',
      laneSnooze: 'Note it down',
      laneSnoozed: 'Noted',
      laneSeriesHint: 'Last 12 weeks · one cell per day, filled when something moved',
      laneSuggest: 'A few starting points',
      laneSuggestHint: 'Picked from your folders and tags. Click one to drop it into the editor above, then save.',
      laneQuiet: 'quiet',
      laneNone: 'Never touched',
      laneUse: 'Use this',
      heatMetric: 'Metric',
      metricWords: 'Words',
      metricNotes: 'Notes',
      metricLinks: 'Links',
      metricRevisions: 'Revisions',
      metricScore: 'Score',
      notesShort: 'n',
      yearPick: 'Year',
      topMonth: 'Busiest month',
      topWeekday: 'Busiest weekday',
      yearPortrait: 'This year',
      yearPortraitBody: 'This year you left {words} words in the vault, created {notes} notes, {score} points in total. Heaviest month: {month}. You write most often on {weekday}.',
      yearBest: 'Best single day {day} ({score} pts)',
      libFacts: 'Vault facts',
      libFirst: 'First entry',
      libFirstSub: '{n} productive days',
      libAvg: 'Daily average',
      libAvgSub: 'words',
      libNotes: 'Notes',
      libNotesSub: 'total',
      libLongest: 'Longest note',
      yearScore: 'Year points',
      yearScoreSub: '{n} active days',
      laneLast: 'Last',
      laneWeeks12: '12w ago',
      laneWeeks6: '6w ago',
      laneToday: 'today',
  todayAvg7: '7-day avg',
  todayYest: 'yesterday',
  todayWeek: 'last 7 days',
  todayTouched: 'old notes edited today',
  formulaNotes: 'new',
  formulaLinks: 'links',
  formulaRev: 'revisions',
  formulaT: 'How the score is computed',
  formulaHint: 'These four inputs are all of it. Changing a weight moves every day immediately.',
  formulaSrc: 'Sources: frontmatter "created" counts as a new note, file mtime counts as a revision, and each note contributes at most maxWordsPerNote words - one giant transcript cannot max out a day.',
  formulaCap: 'Daily cap {n} keeps a single perfect day from flattening the whole curve.',
  todayNoTouched: 'Only new notes today, nothing revisited.',
  todayCardWhy: 'Today\'s pick',
  todayCardCopy: 'Copy path',
  todayCardSnooze: 'Not now',
  todayCardReset: 'Bring all back',
  todayCardSnoozed: '{n} set aside today · bring back',
  recapLast: 'Last week',
  recapBefore: 'week before',
  recapUp: 'up',
  recapDown: 'down',
  recapFlat: 'flat vs the week before',
  todayWeekCard: 'Copy week report',
  todayWeekHint: 'Seven days of word counts as plain text',
  focus: 'Focus',
  focusMeasured: 'measured',
  focusEstimated: 'estimated',
  focusHint: 'Days with file-system events use measured time; the rest are estimated from word count. This says a .md changed, not that someone sat there the whole time.',
  durSec: 's',
  durMin: 'min',
  durHour: 'h',
  todayVs: 'vs yesterday',
  todayVsUp: 'words',
  todayVsDown: 'words',
      memoSearch: 'Search memos',
      memoSearchPh: 'Filter by text…',
      memoNoHit: 'No matching memos.',
      memoEdit: 'Edit',
      memoSaveEdit: 'Save',
      memoCancel: 'Cancel',
      dayTitle: 'Day detail',
      dayCreated: 'Created',
      dayEdited: 'Edited',
      dayClose: 'Close',
      dayClickHint: 'Click a cell for the day',
      dayDecompT: 'How this day added up',
      dayDecompHint: 'The four inputs converted with your current weights; change a weight and these follow.',
      shareCard: 'Share card SVG',
      shareText: 'Copy share text',
      shareCopied: 'Share text copied',
    });

    let active = zh;
    function t(key, params) {
      const dict = active || zh;
      let text = dict[key];
      if (text === undefined) text = zh[key];
      if (text === undefined) return key;
      if (!params) return text;
      return String(text).replace(/\{(\w+)\}/g, function (m, name) {
        return params[name] === undefined ? m : String(params[name]);
      });
    }

    function fmtInt(n) {
      const v = Math.round(Number(n) || 0);
      return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    function fmtCompact(n) {
      const v = Number(n) || 0;
      if (v >= 1000000) return (v / 1000000).toFixed(v >= 10000000 ? 0 : 1).replace(/\.0$/, '') + 'M';
      if (v >= 10000) return (v / 1000).toFixed(v >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'k';
      return fmtInt(v);
    }

    function fmtPct(n) {
      const v = Math.round(Number(n) || 0);
      if (v > 0) return '+' + v + '%';
      return v + '%';
    }

    // 秒数说人话：一分钟以下按秒，一小时以下按分钟，再往上给一位小数的小时
    function fmtDur(sec) {
      const s = Math.max(0, Math.round(Number(sec) || 0));
      if (s < 60) return s + ' ' + t('durSec');
      if (s < 3600) return Math.round(s / 60) + ' ' + t('durMin');
      return (s / 3600).toFixed(1) + ' ' + t('durHour');
    }

    function shortDay(key) {
      if (!key) return '';
      const p = String(key).split('-');
      if (p.length !== 3) return String(key);
      return Number(p[1]) + '/' + Number(p[2]);
    }

    function gradeOf(score, cap) {
      const ratio = cap > 0 ? score / cap : 0;
      if (ratio >= 0.8) return t('grade.4');
      if (ratio >= 0.55) return t('grade.3');
      if (ratio >= 0.3) return t('grade.2');
      if (ratio > 0) return t('grade.1');
      return t('grade.0');
    }

    const RING = 'M395 148 A176 176 0 1 0 320 421';
    const PULSE = 'M96 256 L176 256 L205 212 L238 320 L272 166 L301 256 L416 256';

    function Mark(props) {
      const size = props && props.size ? props.size : 18;
      // 两条渐变都用主题变量：环吃 --pw-p2→--pw-p1，脉冲吃 --pw-acc→--pw-fg，
      // 换页换主色、切明暗都跟着走，不用为每个主题写死色值。
      return h(
        'svg',
        {
          className: 'pw-mark',
          width: size,
          height: size,
          viewBox: '0 0 512 512',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('defs', null,
          h('linearGradient', { id: 'pwMarkRing', x1: '0', y1: '0', x2: '1', y2: '1' },
            h('stop', { offset: '0%', stopColor: 'var(--pw-p2)' }),
            h('stop', { offset: '100%', stopColor: 'var(--pw-p1)' })),
          h('linearGradient', { id: 'pwMarkPulse', x1: '0', y1: '0', x2: '1', y2: '1' },
            h('stop', { offset: '0%', stopColor: 'var(--pw-acc)' }),
            h('stop', { offset: '100%', stopColor: 'var(--pw-fg)' }))),
        h('path', {
          d: RING,
          stroke: 'url(#pwMarkRing)',
          strokeWidth: 34,
          strokeLinecap: 'round',
          opacity: 0.5,
          pathLength: '1',
        }),
        h('path', {
          d: PULSE,
          stroke: 'url(#pwMarkPulse)',
          strokeWidth: 34,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          pathLength: '1',
        })
      );
    }

    // ---------------------------------------------------------------- heatmap
    // 热力图可选指标；focusSec 需要真实编辑会话，DSH 端没有，故不列
    const HEAT_METRICS = ['words', 'notes', 'links', 'revisions', 'score'];

    function metricOf(cell, metric) {
      if (!cell) return 0;
      if (metric === 'score') return cell.score || 0;
      return cell[metric] || 0;
    }

    // 用 95 分位当分母：库里总有一两天特别猛，直接取 max 会把其余格子压平
    function metricDenom(heat, metric, cap) {
      if (metric === 'score') return cap || 120;
      const vals = [];
      for (const c of heat) {
        const v = metricOf(c, metric);
        if (v > 0) vals.push(v);
      }
      if (!vals.length) return 1;
      vals.sort(function (a, b) { return a - b; });
      return Math.max(1, vals[Math.min(vals.length - 1, Math.floor(vals.length * 0.95))]);
    }

    // 四档阈值：分母已由 metricDenom 归一（贡献分用 cap，其余用 95 分位），
    // 所以这里只按比例切，切点选 0.15/0.4/0.7 让中间档厚一点，避免满屏最深色。
    function heatLevel(v, denom) {
      if (!v) return 0;
      const r = v / (denom || 1);
      if (r <= 0.15) return 1;
      if (r <= 0.4) return 2;
      if (r <= 0.7) return 3;
      return 4;
    }

    /** 一条赛道最近 N 天的命中条：左旧右新，一格一天。只画，不算。 */
    function LaneBar(props) {
      const item = props.item || {};
      const days = Number(item.seriesDays) || 84;
      const hit = Object.create(null);
      (item.series || []).forEach(function (s) { hit[s.day] = s.n || 1; });
      const cells = [];
      for (let i = 0; i < days; i += 1) {
        const on = hit[i];
        cells.push(h('i', { key: 'd' + i, className: 'pw-lane-cell' + (on ? ' is-hit' : '') }));
      }
      return h('div', { className: 'pw-lane' },
        h('div', { className: 'pw-lane-track' }, cells),
        h('div', { className: 'pw-lane-axis' },
          h('span', null, t('laneWeeks12')),
          h('span', null, t('laneWeeks6')),
          h('span', null, t('laneToday'))));
    }

    /** 12 周时间带：一格一天，左旧右新，颜色越深写得越多。数据直接取自 heat 末尾 84 格。 */
    function WeekBand(props) {
      const heat = (props.heat || []).slice(-84);
      if (!heat.length) return Empty();
      let max = 1;
      for (const c of heat) max = Math.max(max, c.words || 0);
      const cells = heat.map(function (c, i) {
        const v = c.words || 0;
        const op = v > 0 ? 0.34 + (v / max) * 0.62 : 0;
        return h('i', {
          key: c.key,
          className: 'pw-band-cell' + (v > 0 ? '' : ' is-zero') + (i === heat.length - 1 ? ' is-now' : ''),
          style: v > 0 ? { opacity: String(Math.round(op * 100) / 100) } : undefined,
          title: c.key + ' · ' + fmtInt(v) + ' ' + t('wordsShort'),
        });
      });
      // 月份刻度：每月 1 号起一格，用 grid-column 定位
      const axis = [];
      heat.forEach(function (c, i) {
        if (String(c.key).slice(8) === '01') {
          axis.push(h('span', { key: 'm' + c.key, style: { gridColumn: String(i + 1) } }, (Number(String(c.key).slice(5, 7)) || 0) + '月'));
        }
      });
      return h('div', { className: 'pw-band' },
        h('div', { className: 'pw-band-track' }, cells),
        axis.length ? h('div', { className: 'pw-band-axis' }, axis) : null);
    }

    /** 最近七天柱：一格一天，最右是今天。 */
    function WeekBars(props) {
      const week = props.week || [];
      if (!week.length) return Empty();
      let max = 1;
      for (const d of week) max = Math.max(max, d.words || 0);
      const WD = ['日', '一', '二', '三', '四', '五', '六'];
      return h('div', { className: 'pw-wk' }, week.map(function (d) {
        const v = d.words || 0;
        const wd = new Date(d.key + 'T00:00:00').getDay();
        return h('div', { key: d.key, className: 'pw-wk-col' + (d.today ? ' is-today' : ''), title: d.key + ' · ' + fmtInt(v) + ' ' + t('wordsShort') },
          h('span', { className: 'pw-wk-bar' + (v > 0 ? '' : ' is-zero'), style: { height: (v > 0 ? Math.max(6, Math.round(v / max * 100)) : 0) + '%' } }),
          h('span', { className: 'pw-wk-k' }, d.today ? t('laneToday') : WD[wd]));
      }));
    }

    /** 知识地层：四周堆积面积图。四层各自归一化后再叠，词数才不会把其它三层压平。 */
    function StrataChart(props) {
      const weeks = props.weeks || [];
      if (!weeks.length) return Empty();
      const KEYS = ['words', 'notes', 'links', 'revisions'];
      const maxs = KEYS.map(function (k) {
        let m = 1;
        weeks.forEach(function (w) { m = Math.max(m, Number(w[k]) || 0); });
        return m;
      });
      const norm = weeks.map(function (w) {
        return KEYS.map(function (k, i) { return (Number(w[k]) || 0) / maxs[i]; });
      });
      const W = 820, H = 200, padB = 22;
      const plotH = H - padB;
      const stepX = weeks.length > 1 ? W / (weeks.length - 1) : W;
      const layers = [];
      for (let k = 0; k < 4; k += 1) {
        const top = [], bot = [];
        for (let i = 0; i < weeks.length; i += 1) {
          let below = 0;
          for (let j = 0; j < k; j += 1) below += norm[i][j];
          const x = (i * stepX).toFixed(1);
          top.push(x + ',' + (plotH - ((below + norm[i][k]) / 4) * plotH).toFixed(1));
          bot.push(x + ',' + (plotH - (below / 4) * plotH).toFixed(1));
        }
        layers.push(h('path', {
          key: 'l' + k,
          className: 'pw-stratum pw-stratum-' + k,
          d: 'M' + top.join('L') + 'L' + bot.reverse().join('L') + 'Z',
        }));
      }
      // 每 8 周一个刻度
      const ticks = [];
      for (let i = 0; i < weeks.length; i += 8) {
        ticks.push(h('text', {
          key: 't' + i,
          className: 'pw-stratum-tick',
          x: (i * stepX).toFixed(1),
          y: H - 6,
          textAnchor: i === 0 ? 'start' : (i + 8 >= weeks.length ? 'end' : 'middle'),
        }, weeks[i].label));
      }
      // 命中带：地层连成一片没有单周图形，铺透明竖条接鼠标
      const bandW = weeks.length > 1 ? Math.max(6, stepX * 0.86) : W;
      const hits = weeks.map(function (w, i) {
        const tip = w.label + ' · ' + t('strataL0') + ' ' + fmtInt(w.words || 0)
          + ' · ' + t('strataL1') + ' ' + (w.notes || 0)
          + ' · ' + t('strataL2') + ' ' + (w.links || 0)
          + ' · ' + t('strataL3') + ' ' + (w.revisions || 0);
        return h('rect', {
          key: 'h' + w.from,
          className: 'pw-stratum-hit',
          x: (i * stepX - bandW / 2).toFixed(1),
          y: 0,
          width: bandW.toFixed(1),
          height: plotH,
        }, h('title', null, tip));
      });
      return h('svg', { className: 'pw-strata', viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none' },
        layers, ticks, hits);
    }

    function HeatMap(props) {
      const heat = props.heat || [];
      const cap = props.cap || 120;
      const metric = props.metric || 'score';
      const denom = metricDenom(heat, metric, cap);
      if (!heat.length) return null;
      // align to weeks starting Monday
      const first = heat[0].key;
      const parts = first.split('-').map(Number);
      const d0 = new Date(parts[0], parts[1] - 1, parts[2]);
      const lead = (d0.getDay() + 6) % 7;
      const cells = [];
      for (let i = 0; i < lead; i += 1) cells.push(null);
      for (const item of heat) cells.push(item);
      const cols = [];
      for (let i = 0; i < cells.length; i += 7) cols.push(cells.slice(i, i + 7));
      const months = [];
      let lastMonth = -1;
      cols.forEach(function (col, idx) {
        const probe = col.find(function (c) { return c; });
        if (!probe) return;
        const p = probe.key.split('-').map(Number);
        if (p[1] !== lastMonth) {
          lastMonth = p[1];
          months.push({ idx: idx, label: p[1] + '月' });
        }
      });
      // a month with only one column of room cannot hold its own label; drop it
      const shown = months.filter(function (m, i) {
        const next = months[i + 1];
        return !next || next.idx - m.idx >= 2;
      });
      return h(
        'div',
        { className: 'pw-heat' },
        h(
          'div',
          { className: 'pw-heat-months' },
          shown.map(function (m) {
            return h('span', { key: 'm' + m.idx, style: { left: m.idx * 13 + 'px' } }, m.label);
          })
        ),
        h(
          'div',
          { className: 'pw-heat-grid' },
          cols.map(function (col, ci) {
            return h(
              'div',
              { className: 'pw-heat-col', key: 'c' + ci },
              col.map(function (cell, ri) {
                if (!cell) return h('span', { key: 'e' + ri, className: 'pw-heat-dot pw-heat-0' });
                const pickable = typeof props.onPick === 'function';
                const v = metricOf(cell, metric);
                return h('span', {
                  key: cell.key,
                  className: 'pw-heat-dot pw-heat-' + heatLevel(v, denom) + (pickable ? ' is-pick' : ''),
                  title: cell.key + ' · ' + fmtInt(cell.words) + ' ' + t('wordsShort')
                    + ' · ' + fmtInt(cell.notes) + ' ' + t('notesShort')
                    + (pickable ? ' · ' + t('dayClickHint') : ''),
                  onClick: pickable ? function () { props.onPick(cell.key); } : undefined,
                });
              })
            );
          })
        ),
        h('div', { className: 'pw-heat-foot' }, t('heatHint'))
      );
    }

    // ------------------------------------------------------------------ trend
    function buckets(days) {
      const list = days || [];
      if (list.length <= 45) return list.map(function (d) { return { label: shortDay(d.key), words: d.words, score: d.score }; });
      const size = Math.ceil(list.length / 40);
      const out = [];
      for (let i = 0; i < list.length; i += size) {
        const slice = list.slice(i, i + size);
        let words = 0;
        let score = 0;
        for (const d of slice) { words += d.words; score += d.score; }
        out.push({ label: shortDay(slice[0].key), words: words, score: score });
      }
      return out;
    }

    // 按星期几把区间内的分堆起来：周中猛还是周末猛，一眼能看出来
    function weekdayOfKey(key) {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ''));
      if (!m) return -1;
      const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
      const wd = dt.getDay();
      return wd === 0 ? 6 : wd - 1;
    }

    function WeekdayBars(props) {
      const days = props.days || [];
      const sum = [0, 0, 0, 0, 0, 0, 0];
      const cnt = [0, 0, 0, 0, 0, 0, 0];
      days.forEach(function (d) {
        const i = weekdayOfKey(d.key);
        if (i < 0) return;
        sum[i] += d.score || 0;
        if ((d.score || 0) > 0) cnt[i] += 1;
      });
      const max = sum.reduce(function (a, v) { return Math.max(a, v); }, 0);
      if (!max) return h('div', { className: 'pw-note' }, t('noData'));
      const peak = sum.indexOf(max);
      return h('div', { className: 'pw-wd' },
        sum.map(function (v, i) {
          const pct = Math.max(2, Math.round((v / max) * 100));
          return h('div', {
            key: 'wd' + i,
            className: 'pw-wd-col' + (i === peak ? ' is-peak' : ''),
            title: WEEK_LABELS[i] + ' · ' + fmtInt(v) + ' 分 · ' + cnt[i] + ' 天有产出',
          },
            h('span', { className: 'pw-wd-bar', style: { height: pct + '%' } }),
            h('span', { className: 'pw-wd-k' }, WEEK_LABELS[i]));
        }),
        h('div', { className: 'pw-wd-foot' }, t('wdPeak', { d: WEEK_LABELS[peak], n: fmtInt(max) })));
    }

    function Trend(props) {
      const items = buckets(props.days);
      if (!items.length) return h('div', { className: 'pw-note' }, t('noData'));
      const max = items.reduce(function (m, it) { return Math.max(m, it.words); }, 1);
      return h(
        'div',
        { className: 'pw-trend' },
        h(
          'div',
          { className: 'pw-trend-bars' },
          items.map(function (it, i) {
            const pct = Math.max(1.5, (it.words / max) * 100);
            return h('div', {
              key: 'b' + i,
              className: 'pw-trend-bar',
              style: { height: pct + '%' },
              title: it.label + ' · ' + fmtInt(it.words) + ' ' + t('wordsShort'),
            });
          })
        ),
        h(
          'div',
          { className: 'pw-trend-axis' },
          h('span', null, items.length ? items[0].label : ''),
          h('span', null, (props.days || []).length <= 45 ? t('trendDays', { n: (props.days || []).length }) : t('trendHint')),
          h('span', null, items.length ? items[items.length - 1].label : '')
        )
      );
    }

    // ------------------------------------------------------------------- rows
    function Stat(props) {
      return h(
        'div',
        { className: 'pw-stat' },
        h('div', { className: 'pw-stat-v' }, props.value),
        h('div', { className: 'pw-stat-k' }, props.label)
      );
    }

    function Pair(props) {
      const now = props.now || 0;
      const prev = props.prev || 0;
      const max = Math.max(now, prev, 1);
      return h(
        'div',
        { className: 'pw-pair' },
        h('div', { className: 'pw-pair-head' },
          h('span', { className: 'pw-pair-k' }, t('weekWords')),
          h('span', { className: 'pw-pair-d ' + (props.delta >= 0 ? 'is-up' : 'is-down') }, fmtPct(props.delta))
        ),
        h('div', { className: 'pw-pair-bars' },
          h('div', { className: 'pw-pair-row' },
            h('span', { className: 'pw-pair-l' }, t('thisWeek')),
            h('span', { className: 'pw-pair-track' }, h('span', { className: 'pw-pair-fill is-cur', style: { width: Math.round((now / max) * 100) + '%' } })),
            h('span', { className: 'pw-pair-v' }, fmtCompact(now))
          ),
          h('div', { className: 'pw-pair-row' },
            h('span', { className: 'pw-pair-l' }, t('lastWeek')),
            h('span', { className: 'pw-pair-track' }, h('span', { className: 'pw-pair-fill', style: { width: Math.round((prev / max) * 100) + '%' } })),
            h('span', { className: 'pw-pair-v' }, fmtCompact(prev))
          )
        ),
        h('div', { className: 'pw-pair-foot' }, props.label || '')
      );
    }

    function copyPath(path, done) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(path).then(done, function () { done(); });
          return;
        }
      } catch (err) { /* ignore */ }
      done();
    }

    // ------------------------------------------------------------------ panel
// ---------------------------------------------------------------- views

    // ---- v3.0.0：下一步清单 + AI 复盘
    Object.assign(zh, {
      tabThink: '下一步',
      thinkHint: '还没做完的事、写了个头的笔记、最近在转向什么。不用 key，也不联网。',
      thinkOpenT: '悬而未决', thinkOpenHint: '正文里带问号或 TODO 的行；挂得越久越靠前',
      thinkOpenEmpty: '没有挂着的问题。',
      thinkQuestion: '问句',
      thinkDays: '挂了 {n} 天',
      thinkWords: '{w} 词',
      thinkDraftsT: '断头笔记', thinkDraftsHint: '写了个头就没再动（≤ 120 词，且放了至少 2 天）',
      thinkDraftsEmpty: '没有断头的笔记。',
      thinkMomT: '主题流向', thinkMomHint: '近 {n} 天和前 {n} 天比，标签多了还是少了',
      thinkRising: '升温', thinkFalling: '降温', thinkMomEmpty: '标签变化还不够多。',
      thinkAskT: 'AI：问三个下一步', thinkAskHint: '把这周的统计交给你的模型，让它接着你写过的往下问',
      thinkAskBtn: '生成三个问题', thinkAsking: '正在想…', thinkAskNeedCfg: '先在「数据」页底部把 AI 接口配好。',
      thinkAskEmpty: '模型没给出问题。',
      aiT: 'AI 复盘', aiHint: '用你自己的模型复盘这段时间；只在你点按钮时才发请求',
      aiNotCfg: '还没有配置 AI 接口。到「数据」页底部填一下。',
      aiPeriodWeek: '近 7 天', aiPeriodMonth: '近 30 天',
      aiTonePlain: '平实', aiToneCoach: '像教练', aiToneSharp: '更冷更短',
      aiWithTitles: '带上笔记标题',
      aiReviewBtn: '让 AI 复盘', aiReviewing: '正在复盘…',
      aiSaveNote: '存成笔记', aiCopy: '复制', aiNoteSaved: '已存到 {path}', aiFailed: '请求失败',
      aiSetT: 'AI 接口（自带 key）', aiSetHint: 'OpenAI 兼容的 /chat/completions；key 只落在本机 config.json，不进页面数据，也不进导出',
      aiPreset: '预设', aiBaseUrl: 'Base URL', aiModel: '模型名', aiKey: 'API Key',
      aiKeySaved: '已存，尾号 {n}', aiKeyHint: 'Ollama 等本机地址可以留空',
      aiSave: '保存', aiCfgSaved: '已保存', aiTest: '测试连接', aiTesting: '测试中…', aiTestOk: '连接正常 · {ms} ms',
      aiClearKey: '清除 key',
      aiRisk: '没点按钮就不会发出任何请求。点「让 AI 复盘」时，数据里只发统计数字、标签、标题和带问号的句子，不发送正文全文。',
    });

    Object.assign(en, {
      tabThink: 'Next',
      thinkHint: 'Open loops, unfinished drafts and tag momentum. No key, no network.',
      thinkOpenT: 'Open loops', thinkOpenHint: 'Lines with a question mark or TODO; older first',
      thinkOpenEmpty: 'Nothing left hanging.',
      thinkQuestion: 'Question',
      thinkDays: '{n}d open',
      thinkWords: '{w} words',
      thinkDraftsT: 'Dangling drafts', thinkDraftsHint: 'Started and left for 2+ days, 120 words or less',
      thinkDraftsEmpty: 'No dangling drafts.',
      thinkMomT: 'Tag momentum', thinkMomHint: 'Last {n} days vs the {n} before',
      thinkRising: 'Rising', thinkFalling: 'Falling', thinkMomEmpty: 'Not enough tag movement yet.',
      thinkAskT: 'AI: three next questions', thinkAskHint: 'Hand the week stats to your own model and have it ask three questions that continue your notes',
      thinkAskBtn: 'Generate three questions', thinkAsking: 'Thinking…', thinkAskNeedCfg: 'Configure the AI endpoint at the bottom of the Data page first.',
      thinkAskEmpty: 'The model returned no questions.',
      aiT: 'AI review', aiHint: 'Review this period with your own model; requests are only sent when you press the button',
      aiNotCfg: 'No AI endpoint yet. Fill it in at the bottom of the Data page.',
      aiPeriodWeek: 'Last 7d', aiPeriodMonth: 'Last 30d',
      aiTonePlain: 'Plain', aiToneCoach: 'Coach', aiToneSharp: 'Sharp',
      aiWithTitles: 'Include note titles',
      aiReviewBtn: 'Review with AI', aiReviewing: 'Reviewing…',
      aiSaveNote: 'Save as note', aiCopy: 'Copy', aiNoteSaved: 'Saved to {path}', aiFailed: 'Request failed',
      aiSetT: 'AI endpoint (bring your own key)', aiSetHint: 'Any OpenAI-compatible /chat/completions; the key lives only in local config.json, never in page data or exports',
      aiPreset: 'Preset', aiBaseUrl: 'Base URL', aiModel: 'Model', aiKey: 'API Key',
      aiKeySaved: 'Saved, ends with {n}', aiKeyHint: 'Can be empty for local addresses such as Ollama',
      aiSave: 'Save', aiCfgSaved: 'Saved', aiTest: 'Test', aiTesting: 'Testing…', aiTestOk: 'Connected · {ms} ms',
      aiClearKey: 'Clear key',
      aiRisk: 'Nothing is sent until you press a button. A review sends stats, tags, titles and question-mark lines — never full note bodies.',
    });
    const TABS = ['today', 'lanes', 'board', 'strata', 'moon', 'year', 'review', 'think', 'map', 'insight', 'memo', 'data'];

    // 十一个视图分四栏：先按「你想干什么」分，再按时间尺度分。
    const MENU_GROUPS = [
      { id: 'now', ids: ['today', 'lanes'] },
      { id: 'time', ids: ['board', 'strata', 'moon', 'year'] },
      { id: 'content', ids: ['review', 'think', 'map', 'insight'] },
      { id: 'do', ids: ['memo', 'data'] },
    ];

    function grpKey(id) {
      return 'grp' + id.charAt(0).toUpperCase() + id.slice(1);
    }

    function grpHintKey(id) {
      return 'grpHint' + id.charAt(0).toUpperCase() + id.slice(1);
    }

    const WEEK_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

    function tabLabel(id) {
      return t('tab' + id.charAt(0).toUpperCase() + id.slice(1));
    }

    function shortStamp(ms) {
      const d = new Date(ms || Date.now());
      return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }

    function relStamp(ms, now) {
      const t0 = Number(ms) || 0;
      if (!t0) return '-';
      const gap = Math.max(0, (Number(now) || Date.now()) - t0);
      const min = Math.floor(gap / 60000);
      if (min < 1) return t('justNow');
      if (min < 60) return t('minAgo', { n: min });
      const hr = Math.floor(min / 60);
      if (hr < 24) return t('hourAgo', { n: hr });
      return t('dayAgo', { n: Math.floor(hr / 24) });
    }

    /** 库路径只露末两段，完整路径放 title，避免把本机目录结构摆在面板上 */
    function shortVault(p) {
      if (!p) return '';
      const segs = String(p).split(/[\\/]+/).filter(Boolean);
      if (segs.length <= 2) return segs.join('/');
      return '…/' + segs.slice(-2).join('/');
    }

    function Card(title, hint) {
      const children = Array.prototype.slice.call(arguments, 2);
      return h('section', { className: 'pw-card' },
        h('div', { className: 'pw-card-head' },
          h('h3', null, title),
          hint ? h('span', { className: 'pw-card-hint' }, hint) : null),
        children);
    }

    function Empty(text) {
      return h('div', { className: 'pw-none' }, text || t('noData'));
    }

    function Rows(items, opts) {
      const o = opts || {};
      if (!items || !items.length) return Empty(o.empty);
      return h('ol', { className: 'pw-list' }, items.map(function (it, i) {
        return h('li', {
          key: it.key || it.path || 'r' + i,
          className: 'pw-row',
          title: o.hintPath === false ? '' : (it.path || ''),
          onClick: function () {
            if (!it.path) return;
            copyPath(it.path, o.done);
          },
        },
          h('span', { className: 'pw-row-i' }, String(i + 1).padStart(2, '0')),
          h('span', { className: 'pw-row-t' }, it.title == null ? '' : String(it.title)),
          h('span', { className: 'pw-row-tag' }, it.tag == null ? '' : String(it.tag)),
          h('span', { className: 'pw-row-v' }, it.value == null ? '' : String(it.value)));
      }));
    }

    function BarRows(items) {
      if (!items || !items.length) return Empty();
      let max = 1;
      items.forEach(function (it) { max = Math.max(max, it.value || 0); });
      return h('div', { className: 'pw-bars' }, items.map(function (it, i) {
        const v = it.value || 0;
        return h('div', { key: it.key || 'b' + i, className: 'pw-bar-row' + (it.cls ? ' ' + it.cls : ''), title: it.tip || '' },
          h('span', { className: 'pw-bar-l' }, it.label),
          h('span', { className: 'pw-bar-track' },
            h('span', {
              className: 'pw-bar-fill' + (it.on ? ' is-on' : '') + (v > 0 ? '' : ' is-zero'),
              style: { width: (v > 0 ? Math.max(2, Math.round(v / max * 100)) : 0) + '%' },
            })),
          h('span', { className: 'pw-bar-v' }, it.text == null ? fmtCompact(v) : it.text));
      }));
    }

    function ColBars(items) {
      if (!items || !items.length) return Empty();
      let max = 1;
      items.forEach(function (it) { max = Math.max(max, it.value || 0); });
      return h('div', { className: 'pw-cols' }, items.map(function (it, i) {
        const v = it.value || 0;
        return h('div', { key: it.key || 'c' + i, className: 'pw-col', title: it.tip || '' },
          h('span', {
            className: 'pw-col-bar' + (it.on ? ' is-on' : '') + (v > 0 ? '' : ' is-zero'),
            style: { height: (v > 0 ? Math.max(3, Math.round(v / max * 100)) : 0) + '%' },
          }),
          h('span', { className: 'pw-col-k' }, it.label == null ? '' : String(it.label)));
      }));
    }

    // 24 小时分布：由 7x24 网格按列求和，后端不再重复下发
    function hoursFromGrid(grid) {
      const out = [];
      for (let hh = 0; hh < 24; hh += 1) out.push({ hour: hh, words: 0, notes: 0 });
      const rows = (grid && grid.rows) || [];
      for (const row of rows) {
        const cells = row.cells || [];
        for (let hh = 0; hh < 24; hh += 1) {
          const c = cells[hh];
          if (!c) continue;
          out[hh].words += c.words || 0;
          out[hh].notes += c.notes || 0;
        }
      }
      return out;
    }

    function HourBars(hours) {
      if (!hours || !hours.length) return Empty();
      let max = 1;
      hours.forEach(function (x) { max = Math.max(max, x.words || 0); });
      return h('div', { className: 'pw-hours' }, hours.map(function (x) {
        return h('div', {
          key: 'h' + x.hour,
          className: 'pw-hour',
          title: String(x.hour).padStart(2, '0') + ':00 · ' + fmtInt(x.words) + ' ' + t('words') + ' · ' + x.notes + ' ' + t('notes'),
        },
          h('span', { className: 'pw-hour-bar', style: { height: Math.max(3, Math.round((x.words || 0) / max * 100)) + '%' } }),
          h('span', { className: 'pw-hour-k' }, x.hour % 6 === 0 ? String(x.hour) : ''));
      }));
    }

    // 7×24 时段网格；g 为宿主 insight.grid
    function HourGrid(g) {
      if (!g || !g.rows || !g.rows.length) return Empty(t('gridEmpty'));
      const all = [];
      for (const row of g.rows) {
        for (const c of row.cells) if (c.words > 0) all.push(c.words);
      }
      if (!all.length) return Empty(t('gridEmpty'));
      // 用 95 分位做分母：单个批量导入的极端格不会把其余格子压成全暗
      all.sort(function (a, b) { return a - b; });
      const denom = Math.max(1, all[Math.min(all.length - 1, Math.floor(all.length * 0.95))]);
      const hourHead = [];
      for (let hh = 0; hh < 24; hh += 1) {
        hourHead.push(h('span', { key: 'hh' + hh, className: 'pw-grid-h' }, hh % 6 === 0 ? String(hh) : ''));
      }
      return h('div', { className: 'pw-gridwrap' },
        h('div', { className: 'pw-grid-row pw-grid-head' },
          h('span', { className: 'pw-grid-k' }, ''),
          h('div', { className: 'pw-grid-cells' }, hourHead)),
        g.rows.map(function (row) {
          return h('div', { key: 'd' + row.dow, className: 'pw-grid-row' },
            h('span', { className: 'pw-grid-k' }, WEEK_LABELS[row.dow] || ''),
            h('div', { className: 'pw-grid-cells' }, row.cells.map(function (c) {
              const v = c.words || 0;
              const r = v > 0 ? Math.min(1, Math.sqrt(v / denom)) : 0;
              return h('span', {
                key: 'c' + c.dow + '-' + c.hour,
                className: 'pw-grid-c' + (v > 0 ? '' : ' is-zero'),
                style: v > 0 ? { opacity: String(0.18 + 0.82 * r) } : null,
                title: (WEEK_LABELS[c.dow] || '') + ' ' + String(c.hour).padStart(2, '0') + ':00 · '
                  + fmtInt(v) + ' ' + t('words') + ' · ' + (c.notes || 0) + ' ' + t('notes'),
              });
            })));
        }),
        g.peak
          ? h('div', { className: 'pw-grid-foot' },
              t('gridPeak') + ' · ' + (WEEK_LABELS[g.peak.dow] || '') + ' '
                + String(g.peak.hour).padStart(2, '0') + ':00 · ' + fmtInt(g.peak.words) + ' ' + t('words'))
          : null);
    }

    function Chips(items) {
      if (!items || !items.length) return Empty();
      return h('div', { className: 'pw-chips' }, items.map(function (it, i) {
        return h('span', { key: it.key || 't' + i, className: 'pw-chip', title: it.tip || '' },
          it.label, ' ', h('b', null, String(it.value)));
      }));
    }

    // 宿主发的是稀疏月相（只带有数据的日子），这里补回 42 格；旧格式原样透传。
    function moonCellsFull(m) {
      const cells = (m && m.cells) || [];
      if (cells.length && cells[0] && cells[0].key) return cells;
      const lead = (m && m.lead) || 0;
      const days = (m && m.days) || 30;
      const byDay = {};
      for (let i = 0; i < cells.length; i += 1) {
        const c = cells[i];
        if (c && c.day) byDay[c.day] = c;
      }
      const out = [];
      for (let i = 0; i < 42; i += 1) {
        const d = i - lead + 1;
        if (d < 1 || d > days) {
          out.push({ key: 'x' + i, inMonth: false, score: 0, words: 0, notes: 0 });
          continue;
        }
        const c = byDay[d] || {};
        out.push({
          key: (m.year || 0) + '-' + (m.month || 0) + '-' + d,
          day: d,
          inMonth: true,
          score: c.score || 0,
          words: c.words || 0,
          notes: c.notes || 0,
        });
      }
      return out;
    }

    // ---- 月相：真实朔望周期（与 Obsidian 端同一组常量）
    const SYNODIC = 29.530588853;
    const NEW_MOON_REF = Date.UTC(2000, 0, 6, 18, 14);

    function moonPhase(ms) {
      const days = (ms - NEW_MOON_REF) / 86400000;
      const p = (days / SYNODIC) % 1;
      return p < 0 ? p + 1 : p;
    }

    function moonPathD(cx, cy, r, phase) {
      const p = ((phase % 1) + 1) % 1;
      const outerSweep = p < 0.5 ? 1 : 0;
      const rx = r * Math.abs(Math.cos(2 * Math.PI * p));
      let innerSweep;
      if (p < 0.25) innerSweep = 0;
      else if (p < 0.5) innerSweep = 1;
      else if (p < 0.75) innerSweep = 0;
      else innerSweep = 1;
      return 'M ' + cx + ' ' + (cy - r)
        + ' A ' + r + ' ' + r + ' 0 0 ' + outerSweep + ' ' + cx + ' ' + (cy + r)
        + ' A ' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + innerSweep + ' ' + cx + ' ' + (cy - r)
        + ' Z';
    }

    function dayKeyOf(d) {
      const x = (d instanceof Date) ? d : new Date(d);
      return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    }

    function MoonGlyph(props) {
      const size = props.size || 26;
      const r = size / 2 - 1.5;
      const c = size / 2;
      const op = 0.16 + 0.84 * Math.max(0, Math.min(1, props.intensity || 0));
      return h('svg', { width: size, height: size, viewBox: '0 0 ' + size + ' ' + size, className: 'pw-moon-svg' },
        h('circle', { cx: c, cy: c, r: r, className: 'pw-moon-dark' }),
        h('path', { d: moonPathD(c, c, r, props.phase), className: 'pw-moon-lit', style: { opacity: op.toFixed(2) } }));
    }

    function MoonGrid(m, cap, onPick) {
      const pickable = typeof onPick === 'function';
      const todayKey = dayKeyOf(new Date());
      return h('div', { key: m.year + '-' + m.month, className: 'pw-moon' },
        h('div', { className: 'pw-moon-week' }, WEEK_LABELS.map(function (w) {
          return h('span', { key: w, className: 'pw-moon-w' }, w);
        })),
        h('div', { className: 'pw-moon-grid' }, moonCellsFull(m).map(function (c) {
          if (!c.inMonth) return h('div', { key: c.key, className: 'pw-moon-cell is-out' });
          const ms = new Date(m.year, (m.month || 1) - 1, c.day, 12, 0, 0).getTime();
          const isToday = c.key === todayKey;
          return h('div', {
            key: c.key,
            className: 'pw-moon-cell' + (isToday ? ' is-today' : '') + (c.score > 0 ? ' has-score' : '') + (pickable ? ' is-pick' : ''),
            title: c.key + ' · ' + fmtInt(c.words || 0) + ' ' + t('words') + ' · ' + c.notes + ' ' + t('notes') + ' · ' + (c.score || 0) + ' ' + t('score') + (pickable ? ' · ' + t('dayClickHint') : ''),
            onClick: pickable ? function () { onPick(c.key); } : undefined,
          },
            h(MoonGlyph, { phase: moonPhase(ms), intensity: (c.score || 0) / cap, size: 34 }),
            h('span', { className: 'pw-moon-day' }, String(c.day)));
        })));
    }

    // ---- today
    function viewToday(P) {
      const v = ((P.d.views || {}).today) || {};
      const e = v.entry || { key: '', words: 0, notes: 0, links: 0, revisions: 0, score: 0 };
      const refs = v.refs || { yesterdayWords: 0, avg7: 0, week: [], weekWords: 0, todayWords: 0 };
      const diff = (refs.todayWords || 0) - (refs.yesterdayWords || 0);
      const diffText = (diff >= 0 ? '+' : '') + fmtInt(diff) + ' ' + (diff >= 0 ? t('todayVsUp') : t('todayVsDown'));
      const line = fmtInt(e.words) + ' ' + t('words') + ' · ' + t('todayVs') + ' ' + diffText
        + ' · ' + t('todayAvg7') + ' ' + fmtInt(refs.avg7) + ' ' + t('words');
      const touched = v.touched || [];
      const tc = v.card || null;
      const snoozed = Number(v.snoozed) || 0;
      const rc = v.recap || null;
      const rcTxt = rc && rc.hasData
        ? t('recapLast') + ' ' + fmtInt(rc.last) + ' ' + t('words') + ' · '
          + (rc.pct === 0
            ? t('recapFlat')
            : (rc.pct > 0 ? t('recapUp') : t('recapDown')) + ' ' + Math.abs(rc.pct) + '%')
          + '（' + t('recapBefore') + ' ' + fmtInt(rc.before) + '）'
        : '';
      const todayCardNode = tc && tc.kind !== 'empty'
        ? h('section', { className: 'pw-card pw-today-card' },
            h('div', { className: 'pw-today-why' }, String(tc.why || '')),
            h('h3', { className: 'pw-today-title' }, String(tc.title || '')),
            tc.lead ? h('p', { className: 'pw-today-lead' }, '「' + String(tc.lead) + '」') : null,
            tc.meta ? h('div', { className: 'pw-today-meta' }, String(tc.meta)) : null,
            tc.path
              ? h('div', { className: 'pw-row-btns' },
                  h('button', {
                    className: 'pw-btn pw-btn-tiny',
                    onClick: function () { copyPath(tc.path, P.done); },
                  }, t('todayCardCopy')),
                  h('button', {
                    className: 'pw-btn pw-btn-tiny',
                    onClick: function () { P.onSnooze(tc.path); },
                  }, t('todayCardSnooze')))
              : null,
            snoozed > 0
              ? h('div', { className: 'pw-today-undo' },
                  h('button', {
                    className: 'pw-btn pw-btn-tiny',
                    onClick: function () { P.onSnooze(''); },
                  }, t('todayCardSnoozed').replace('{n}', String(snoozed))))
              : null)
        : null;
      return h('div', null,
        todayCardNode,
        Card(t('tabToday'), v.key || '',
          h('div', null,
            h('div', { className: 'pw-stats' },
              h(Stat, { label: t('words'), value: fmtInt(e.words) }),
              h(Stat, { label: t('newNotes'), value: String(v.newCount || 0) }),
              h(Stat, { label: t('editCount'), value: String(v.edited || 0) }),
              h(Stat, { label: t('score'), value: fmtInt(e.score) }),
              h(Stat, {
                label: t('focus') + (e.timeQuality === 'measured' ? ' · ' + t('focusMeasured') : ''),
                value: e.focusSec ? fmtDur(e.focusSec) : '-',
              })),
            h('div', { className: 'pw-para' }, line),
            h('div', { className: 'pw-para' }, t('todayLead')))),
        Card(t('todayWeek'), t('todayWeekHint'),
          h('div', null,
            h(WeekBand, { heat: (P.d.heat || []) }),
            h('div', { className: 'pw-para' }, t('todayWeek') + ' ' + fmtInt(refs.weekWords) + ' ' + t('words') + ' · ' + t('todayAvg7') + ' ' + fmtInt(refs.avg7) + ' ' + t('words')),
            h(WeekBars, { week: refs.week }),
            rcTxt ? h('div', { className: 'pw-para pw-recap' }, rcTxt) : null,
            h('div', { className: 'pw-row-btns' },
              h('button', {
                className: 'pw-btn pw-btn-tiny',
                disabled: !!P.busy,
                onClick: function () { P.onExport('week'); },
              }, t('todayWeekCard'))))),
        Card(t('todayTouched'), t('clickCopy'),
          touched.length
            ? Rows(touched.map(function (n) {
                return { key: n.path, title: n.title, path: n.path, tag: n.folder, value: fmtInt(n.words || 0) };
              }), { done: P.done })
            : h('div', { className: 'pw-para' }, t('todayNoTouched'))),
        Card(t('todayNotes'), t('clickCopy'),
          Rows((v.items || []).map(function (n) {
            return { key: n.path, title: n.title, path: n.path, tag: n.folder, value: fmtInt(n.words || 0) };
          }), { empty: t('noToday'), done: P.done })));
    }

    // ---- lanes
    function viewLanes(P) {
      const V = P.d.views || {};
      const list = V.lanes || [];
      const custom = V.lanesCustom || [];
      const advice = V.laneAdvice || null;
      const suggest = V.laneSuggest || [];
      const stateOf = Object.create(null);
      (V.laneStates || []).forEach(function (s) { stateOf[s.name] = s.status || null; });
      return h('div', null,
        advice
          ? Card(t('laneAdviceHint'), '',
              h('div', { className: 'pw-lane-ask' },
                h('p', { className: 'pw-lane-ask-t' }, advice.text),
                h('div', { className: 'pw-row-btns' },
                  advice.path
                    ? h('button', {
                        className: 'pw-btn pw-btn-tiny',
                        onClick: function () { copyPath(advice.path, P.done); },
                      }, t('clickCopy'))
                    : null,
                  h('button', {
                    className: 'pw-btn pw-btn-tiny' + (P.laneSnoozed ? ' pw-chip-off' : ''),
                    onClick: function () { P.onLaneSnooze(advice); },
                    disabled: !!P.laneSnoozed,
                  }, P.laneSnoozed ? t('laneSnoozed') : t('laneSnooze')))))
          : null,
        Card(t('tabLanes'), t('lanesHint'),
          Rows(
            list.map(function (n) {
              return {
                key: n.path,
                title: n.title,
                path: n.path,
                tag: n.stale ? t('staleT') : t('freshT'),
                value: fmtInt(n.words) + ' ' + t('words') + ' · ' + fmtInt(n.daysAgo || 0) + ' ' + t('daysAgo'),
              };
            }),
            { empty: t('noData'), done: P.done }
          )),
        P.laneEdit
          ? Card(t('laneEditT'), t('laneEditHint'),
              h('div', { className: 'pw-memo-box' },
                h('textarea', {
                  className: 'pw-memo-input',
                  rows: 7,
                  value: P.laneText || '',
                  placeholder: t('lanePlaceholder'),
                  onChange: function (e) { P.onLaneText(e.target.value); },
                }),
                h('div', { className: 'pw-row-btns' },
                  h('button', { className: 'pw-btn pw-btn-primary', onClick: P.onLaneSave }, t('laneSave')),
                  h('button', { className: 'pw-btn', onClick: P.onLaneEditOff }, t('laneCancel')),
                  P.laneFlash ? h('span', { className: 'pw-flash' }, P.laneFlash) : null)))
          : Card(t('laneCustom') + ' · ' + fmtInt(custom.length), custom.length ? t('laneSeriesHint') : '',
          custom.length
            ? h('div', { className: 'pw-lanes' },
                custom.map(function (c) {
                  const st = stateOf[c.name] || null;
                  const kind = st ? st.kind : '';
                  return h('div', { key: c.name, className: 'pw-lane-row' },
                    h('div', { className: 'pw-lane-head' },
                      h('span', { className: 'pw-lane-n' }, c.name),
                      h('span', { className: 'pw-lane-st is-' + (kind || 'none') }, st ? st.text : (c.behind ? t('laneBehind') : t('laneOnTime')))),
                    LaneBar({ item: c }),
                    h('div', { className: 'pw-lane-foot' },
                      h('span', null, fmtInt(c.words || 0) + ' ' + t('words') + ' · ' + fmtInt(c.notes || 0) + ' ' + t('notes')),
                      h('span', { className: 'pw-lane-last' }, c.lastTitle ? String(c.lastTitle) : t('laneNone'))));
                }))
            : Empty(t('laneEmpty')),
              h('div', { className: 'pw-row-btns pw-lane-editrow' },
                h('button', { className: 'pw-btn pw-btn-tiny', onClick: P.onLaneEdit }, t('laneEditBtn')))),
        suggest.length
          ? Card(t('laneSuggest') + ' · ' + fmtInt(suggest.length), t('laneSuggestHint'),
              h('div', { className: 'pw-chips' },
                suggest.map(function (s) {
                  return h('button', {
                    key: s.match,
                    className: 'pw-chip',
                    onClick: function () { P.onLaneText((P.laneText || '') + (P.laneText ? '\n' : '') + s.name + ' | ' + s.match + ' | 0'); P.onLaneEdit(); },
                  }, s.name + ' · ' + fmtInt(s.notes || 0) + ' ' + t('notes'));
                })))
          : null);
    }

    // ---- board（原有六块）
    function viewBoard(P) {
      const summary = P.summary || {};
      const streak = P.streak || {};
      const compare = P.compare || {};
      const dirs = (P.d && P.d.dirs) || [];
      const top = (P.d && P.d.top) || [];
      const lead = t('thisWeek') + ' · ' + (compare.label || '');
      let maxDir = 1;
      dirs.forEach(function (d) { maxDir = Math.max(maxDir, d.words || 0); });

      const hero = h('div', { className: 'pw-hero' },
        h('div', { className: 'pw-scorebox' },
          h('div', { className: 'pw-score-line' },
            h('span', { className: 'pw-score' }, fmtInt(summary.score || 0)),
            h('span', { className: 'pw-score-cap' }, t('of', { n: 120 }))),
          h('div', { className: 'pw-grade' }, gradeOf(summary.score || 0, 120)),
          h('div', { className: 'pw-stats' },
            h(Stat, { label: t('words'), value: fmtCompact(summary.words || 0) }),
            h(Stat, { label: t('notes'), value: fmtInt(summary.notes || 0) }),
            h(Stat, { label: t('active'), value: fmtInt(summary.active || 0) }),
            h(Stat, { label: t('streak'), value: fmtInt(streak.current || 0) }),
            h(Stat, { label: t('linksRev'), value: fmtInt(summary.links || 0) + ' / ' + fmtInt(summary.revisions || 0) }),
            h(Stat, { label: t('focusTime'), value: fmtDur(summary.focusSec || 0) }))),
        h(Pair, {
          now: (compare.now && compare.now.words) || 0,
          prev: (compare.prev && compare.prev.words) || 0,
          delta: compare.deltaWords || 0,
          label: compare.label || '',
        }));

      const heatMetric = P.heatMetric || 'score';
      const metricChips = h('div', { className: 'pw-chips' }, HEAT_METRICS.map(function (id) {
        return h('button', {
          key: id,
          className: 'pw-chip' + (id === heatMetric ? ' is-on' : ''),
          onClick: function () { P.onHeatMetric(id); },
        }, t('metric' + id.charAt(0).toUpperCase() + id.slice(1)));
      }));
      const heatCard = Card(t('heat'), (P.d && P.d.rangeLabel) || '',
        metricChips,
        h(HeatMap, { heat: (P.d && P.d.heat) || [], cap: 120, metric: heatMetric, onPick: P.onPickDay }));

      const trendCard = Card(t('trend'), t('trendHint'), h(Trend, { days: (P.d && P.d.days) || [] }));
      const wdCard = Card(t('weekdayT'), t('weekdayHint'), h(WeekdayBars, { days: (P.d && P.d.days) || [] }));

      const dirCard = Card(t('dirs'), '',
        dirs.length
          ? h('div', { className: 'pw-dirs' }, dirs.map(function (d) {
              return h('div', { key: d.folder, className: 'pw-dir' },
                h('span', { className: 'pw-dir-n', title: d.folder }, d.folder),
                h('span', { className: 'pw-dir-track' },
                  h('span', { className: 'pw-dir-fill', style: { width: Math.max(2, Math.round((d.words || 0) / maxDir * 100)) + '%' } })),
                h('span', { className: 'pw-dir-v' }, fmtCompact(d.words || 0)));
            }))
          : h('div', { className: 'pw-note' }, t('noNotes')));

      const topCard = Card(t('top'), t('topHint'),
        Rows(top.map(function (n) {
          return { key: n.path, title: n.title, path: n.path, tag: n.tag, value: fmtInt(n.words || 0) };
        }), { empty: t('noNotes'), done: P.done }));

      return h('div', null, hero, heatCard, h('div', { className: 'pw-two' }, trendCard, wdCard), dirCard, topCard);
    }

    // ---- strata
    function viewStrata(P) {
      const all = ((P.d.views || {}).strata) || [];
      // 新库前面几十周全是 0，整块图会挤在最右边像出错了：从第一个有数据的周往前留两周开始画
      let first = -1;
      for (let i = 0; i < all.length; i += 1) {
        const w = all[i];
        if ((w.words || 0) + (w.notes || 0) + (w.links || 0) + (w.revisions || 0) > 0) { first = i; break; }
      }
      const strata = first > 2 ? all.slice(first - 2) : all;
      let total = 0;
      for (const w of strata) total += (w.words || 0) + (w.notes || 0) + (w.links || 0) + (w.revisions || 0);
      const legend = h('div', { className: 'pw-stratum-legend' },
        [t('strataL0'), t('strataL1'), t('strataL2'), t('strataL3')].map(function (label, i) {
          return h('span', { key: 'lg' + i },
            h('i', { className: 'pw-stratum-sw pw-stratum-' + i }),
            label);
        }));
      const rows = strata.slice().reverse().map(function (w) {
        return {
          key: 'r' + w.from,
          title: w.label,
          tag: (w.active || 0) + ' ' + t('active'),
          value: fmtInt(w.words || 0) + ' ' + t('wordsShort') + ' · ' + (w.notes || 0) + '/' + (w.links || 0) + '/' + (w.revisions || 0),
          path: '',
        };
      });
      return h('div', null,
        Card(t('tabStrata'), t('weekBands'),
          h('div', null,
            StrataChart({ weeks: strata }),
            legend,
            h('p', { className: 'pw-card-hint' }, t('strataSum', { n: strata.length, v: fmtInt(total) })),
            h('p', { className: 'pw-card-hint' }, t('strataNote')))),
        Card(t('weekBands'), '', Rows(rows, { hintPath: false, empty: t('noData') })));
    }

    // ---- moon
    function viewMoon(P) {
      const m = P.moonData;
      const off = P.moonOff || 0;
      const cap = Math.max(120, (m && m.cap) || 120);
      const chips = h('div', { className: 'pw-chips' },
        h('button', { className: 'pw-chip', onClick: function () { P.onMoon(off - 1); } }, t('moonPrev')),
        h('span', { className: 'pw-chip is-on' }, (m && m.label) || t('noData')),
        h('button', {
          className: 'pw-chip' + (off >= 0 ? ' pw-chip-off' : ''),
          disabled: off >= 0,
          onClick: function () { if (off < 0) P.onMoon(off + 1); },
        }, t('moonNext')));
      return h('div', null,
        Card(t('tabMoon'), t('moonHint'),
          chips,
          m && m.cells && m.cells.length
            ? h('div', { className: 'pw-moon-single' }, MoonGrid(m, cap, P.onPickDay))
            : Empty()));
    }

    // ---- year：年度画像（多年度切换 + 最活跃月/星期 + 库档案）
    function viewYear(P) {
      const V = P.d.views || {};
      const list = V.yearAll || [];
      const cur = P.yearPick;
      let y = null;
      for (const b of list) { if (String(b.year) === String(cur)) { y = b; break; } }
      if (!y) {
        const nowY = String(new Date().getFullYear());
        y = (list.filter(function (b) { return String(b.year) === nowY; })[0]) || list[list.length - 1] || { year: new Date().getFullYear(), months: [], words: 0, notes: 0, weekday: [] };
      }
      const lib = V.library || {};
      const items = (y.months || []).map(function (m) {
        return {
          key: m.month,
          label: m.month + t('months'),
          value: m.words || 0,
          tip: m.label + ' · ' + fmtInt(m.words || 0) + ' ' + t('words') + ' · ' + t('monthAvg') + ' ' + fmtInt(m.score || 0),
        };
      });
      const wd = (y.weekday || []).map(function (w) {
        return { key: w.label, label: w.label, value: w.value || 0, tip: w.label + ' · ' + fmtInt(w.value || 0) + ' ' + t('score') };
      });
      const chips = list.length > 1
        ? h('div', { className: 'pw-chips' }, list.map(function (b) {
            return h('button', {
              key: b.year,
              className: 'pw-chip' + (String(b.year) === String(y.year) ? ' is-on' : ''),
              onClick: function () { P.onYearPick(String(b.year)); },
            }, String(b.year));
          }))
        : null;
      const portrait = t('yearPortraitBody', {
        words: fmtInt(y.words || 0),
        notes: fmtInt(y.notes || 0),
        score: fmtInt(y.total || 0),
        month: (y.topMonth && y.topMonth.label) || '-',
        weekday: (y.topWeekday && y.topWeekday.label) || '-',
      });
      const best = y.bestDay
        ? h('div', { className: 'pw-card-hint' }, t('yearBest', { day: y.bestDay.key, score: fmtInt(y.bestDay.score || 0) }))
        : null;
      const longest = lib.longest
        ? h('div', { className: 'pw-lib-item' },
            h('span', { className: 'pw-lib-k' }, t('libLongest')),
            h('b', { className: 'pw-lib-v' }, lib.longest.title),
            h('em', { className: 'pw-lib-s' }, fmtInt(lib.longest.words || 0) + ' ' + t('words')))
        : null;
      return h('div', null,
        Card(t('tabYear') + ' · ' + y.year, t('yearHint'),
          h('div', null,
            chips,
            h('div', { className: 'pw-stats' },
              h(Stat, { label: t('totalWords'), value: fmtCompact(y.words || 0) }),
              h(Stat, { label: t('totalNotes'), value: fmtInt(y.notes || 0) }),
              h(Stat, { label: t('yearScore'), value: fmtInt(y.total || 0) }),
              h(Stat, { label: t('activeDays'), value: fmtInt(y.activeDays || 0) }),
              h(Stat, { label: t('topMonth'), value: (y.topMonth && y.topMonth.label) || '-' }),
              h(Stat, { label: t('topWeekday'), value: (y.topWeekday && y.topWeekday.label) || '-' })),
            ColBars(items),
            best,
            h('p', { className: 'pw-para' }, portrait))),
        Card(t('topMonth') + ' / ' + t('topWeekday'), '',
          h('div', { className: 'pw-stats' },
            h(Stat, { label: t('topMonth') + ' ' + t('words'), value: y.topMonth ? fmtCompact(y.topMonth.words) : '-' }),
            h(Stat, { label: t('topWeekday') + ' ' + t('score'), value: y.topWeekday ? fmtInt(y.topWeekday.value) : '-' })),
          wd.length ? ColBars(wd) : null),
        Card(t('libFacts'), '',
          h('div', { className: 'pw-lib' },
            h('div', { className: 'pw-lib-item' },
              h('span', { className: 'pw-lib-k' }, t('libFirst')),
              h('b', { className: 'pw-lib-v' }, lib.firstDay || '-'),
              h('em', { className: 'pw-lib-s' }, t('libFirstSub', { n: fmtInt(lib.activeDays || 0) }))),
            h('div', { className: 'pw-lib-item' },
              h('span', { className: 'pw-lib-k' }, t('libAvg')),
              h('b', { className: 'pw-lib-v' }, fmtInt(lib.avgWords || 0)),
              h('em', { className: 'pw-lib-s' }, t('libAvgSub'))),
            h('div', { className: 'pw-lib-item' },
              h('span', { className: 'pw-lib-k' }, t('libNotes')),
              h('b', { className: 'pw-lib-v' }, fmtInt(lib.noteCount || 0)),
              h('em', { className: 'pw-lib-s' }, t('libNotesSub'))),
            longest),
          h('div', { className: 'pw-row-btns' },
            h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onExport('year', y.year); } }, t('exportYear')),
            P.flash ? h('span', { className: 'pw-flash' }, P.flash) : null)));
    }

    // ---- review
    function viewReview(P) {
      const V = P.d.views || {};
      const ms = V.milestones || {};
      const ins = V.insight || {};
      const health = ins.health || [];
      const similar = ins.similar || [];
      const weeks = (V.weeks || []).slice(-12);
      const pick = V.review;
      const echoes = V.echo || [];
      const rh = V.rhythm || { days: [], activeDays: 0, totalSessions: 0, totalMinutes: 0, deepDays: 0, best: null, gapMin: 45 };
      const rhDays = (rh.days || []).slice(-21);
      return h('div', null,
        Card(t('tabReview'), t('reviewHint'),
          h('div', { className: 'pw-stats' },
            h(Stat, { label: t('totalWords'), value: fmtCompact(ms.totalWords || 0) }),
            h(Stat, { label: t('totalNotes'), value: fmtInt(ms.totalNotes || 0) }),
            h(Stat, { label: t('activeDays'), value: fmtInt(ms.activeDays || 0) }),
            h(Stat, { label: t('streakBest'), value: fmtInt(ms.streakBest || 0) }),
            h(Stat, { label: t('avgDaily'), value: fmtCompact(ms.avgWordsPerDay || 0) }),
            h(Stat, { label: t('bestDay'), value: ms.bestDay ? shortDay(ms.bestDay.key) : '-' }))),
        aiReviewCard(P),
        Card(t('reviewPick'), t('reviewPickHint'),
          pick
            ? h('div', {
                className: 'pw-pick',
                title: pick.path || '',
                onClick: function () { if (pick.path) copyPath(pick.path, P.done); },
              },
                h('div', { className: 'pw-pick-t' }, String(pick.title || '')),
                pick.lead ? h('p', { className: 'pw-pick-lead' }, String(pick.lead)) : null,
                h('div', { className: 'pw-pick-meta' },
                  h('span', null, t('reviewPickLead', { n: fmtInt(pick.daysAgo || 0), w: fmtInt(pick.words || 0) })),
                  h('span', null, t('reviewPickPool', { n: fmtInt(pick.pool || 0) })),
                  h('span', { className: 'pw-pick-path' }, String(pick.folder || ''))))
            : Empty(t('reviewPickEmpty'))),
        Card(t('echoT'), t('echoHint'),
          echoes.length
            ? h('div', null, echoes.map(function (e) {
                return h('div', {
                  key: e.id || (e.key + '|' + e.path),
                  className: 'pw-pick pw-pick-echo',
                  title: e.path || '',
                  onClick: function () { if (e.path) copyPath(e.path, P.done); },
                },
                  h('div', { className: 'pw-pick-meta' },
                    h('span', { className: 'pw-echo-tag' }, String(e.label || '')),
                    h('span', null, shortDay(e.key)),
                    e.offsetDays ? h('span', null, t('echoOffset', { n: fmtInt(e.offsetDays) })) : null,
                    h('span', { className: 'pw-pick-path' }, String(e.folder || ''))),
                  h('div', { className: 'pw-pick-t' }, String(e.title || '')),
                  e.lead ? h('p', { className: 'pw-pick-lead' }, String(e.lead)) : null,
                  h('div', { className: 'pw-pick-meta' },
                    h('span', null, t('echoLead', { w: fmtInt(e.words || 0) }))));
              }))
            : Empty(t('echoEmpty'))),
        Card(t('rhythmT'), t('rhythmHint', { gap: rh.gapMin || 45 }),
          rh.totalSessions
            ? h('div', null,
                h('div', { className: 'pw-stats' },
                  h(Stat, { label: t('rhythmDays'), value: fmtInt(rh.activeDays || 0) }),
                  h(Stat, { label: t('rhythmSessions'), value: fmtInt(rh.totalSessions || 0) }),
                  h(Stat, { label: t('rhythmMinutes'), value: fmtInt(rh.totalMinutes || 0) }),
                  h(Stat, { label: t('rhythmDeep'), value: fmtInt(rh.deepDays || 0) }),
                  h(Stat, { label: t('rhythmBest'), value: rh.best ? fmtInt(rh.best.minutes) + ' ' + t('minutesUnit') : '-' })),
                BarRows(rhDays.map(function (d) {
                  return {
                    key: d.key,
                    label: shortDay(d.key),
                    value: d.minutes || 0,
                    on: (d.sessions || 0) >= 2,
                    tip: d.key + ' · ' + fmtInt(d.sessions || 0) + ' ' + t('rhythmSessions') + ' · ' + fmtInt(d.minutes || 0) + ' ' + t('minutesUnit'),
                    text: (d.minutes || 0) + 'm',
                  };
                })))
            : Empty(t('rhythmEmpty'))),
        (function () {
          const wk = P.weekData;
          const off = wk ? (wk.offset || 0) : 0;
          const cur = (wk && wk.now) || {};
          const prev = (wk && wk.prev) || {};
          const d = (wk && wk.delta) || {};
          const cell = function (label, a, b, pct) {
            const cls = pct > 0 ? 'is-up' : (pct < 0 ? 'is-down' : 'is-flat');
            const arrow = pct > 0 ? '↑' : (pct < 0 ? '↓' : '→');
            const text = pct === 0 ? t('weekFlat')
              : (pct > 0 ? t('weekUp', { v: Math.abs(pct) + '%' }) : t('weekDown', { v: Math.abs(pct) + '%' }));
            return h('div', { key: label, className: 'pw-wk-cell' },
              h('span', { className: 'pw-wk-k' }, label),
              h('b', null, fmtInt(a || 0)),
              h('em', null, t('weekNow') === '本周' ? '上周 ' + fmtInt(b || 0) : 'last ' + fmtInt(b || 0)),
              h('i', { className: 'pw-wk-trend ' + cls }, arrow + ' ' + text));
          };
          return h('div', null,
            Card(t('weekCmpT'), wk && wk.start ? (wk.start + ' ~ ' + wk.end) : '',
              h('div', { className: 'pw-chips' },
                h('button', { className: 'pw-chip', onClick: function () { P.onWeek(off - 1); } }, t('weekPrev')),
                h('span', { className: 'pw-chip is-on' }, wk && wk.start ? wk.start + ' ~ ' + wk.end : t('noData')),
                h('button', {
                  className: 'pw-chip' + (off === 0 ? ' pw-chip-off' : ''),
                  disabled: off === 0,
                  onClick: function () { if (off < 0) P.onWeek(off + 1); },
                }, t('weekNext')),
                off === 0 ? null : h('button', { className: 'pw-chip', onClick: function () { P.onWeek(0); } }, t('weekBack'))),
              wk && wk.now
                ? h('div', { className: 'pw-wk-grid' },
                    cell(t('weekWords'), cur.words, prev.words, d.words || 0),
                    cell(t('weekNotesAdded'), cur.notes, prev.notes, d.notes || 0),
                    cell(t('weekLinks'), cur.links, prev.links, d.links || 0),
                    cell(t('weekActiveDays'), cur.active, prev.active, d.active || 0))
                : Empty(t('noData'))),
            Card(t('weekMdT'), t('weekMdHint'),
              wk && wk.markdown
                ? h('pre', { className: 'pw-week-md' }, String(wk.markdown))
                : Empty(t('noData')),
              h('div', { className: 'pw-row-btns' },
                h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onWeekCopy(); } }, t('weekCopy')),
                h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onExport('week', null); } }, t('exportWeek')),
                h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onWeekCard(); } }, t('weekCard')),
                h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onWrite('week'); } }, t('writeVault')))),
            Card(t('weeksT'), t('weeksHint'), BarRows(weeks.map(function (w) {
              return { key: w.from, label: w.label, value: w.words || 0, tip: w.from + ' · ' + fmtInt(w.words || 0) + ' ' + t('words') + ' · ' + (w.notes || 0) + ' ' + t('notes') };
            }))));
        })(),
        Card(t('similar'), t('similarHint'), Rows(similar.map(function (s) {
          return { key: s.pathA + '|' + s.pathB, title: s.a + ' ↔ ' + s.b, path: s.pathB || s.pathA, tag: String(s.score), value: '' };
        }), { empty: t('noData'), done: P.done })),
        Card(t('healthT'), t('healthHint'),
          Rows(health.map(function (n) {
            return {
              key: n.path, title: n.title, path: n.path,
              tag: (n.issues || []).map(function (k) { return t('issues.' + k); }).join(' · '),
              value: String(n.score),
            };
          }), { empty: t('noData'), done: P.done })));
    }

    // ---- map
    function viewMap(P) {
      const V = P.d.views || {};
      const m = V.map || { dirs: [], orphans: [], breaks: [], totals: {} };
      const tot = m.totals || {};
      const tags = (V.insight && V.insight.tags) || [];
      const stale = V.stale || [];
      const hits = P.mapHits;
      const maxTag = tags.reduce(function (a, x) { return Math.max(a, x.count || 0); }, 1);
      const dirs = m.dirs || [];
      const breaks = m.breaks || [];
      const orphans = m.orphans || [];
      return h('div', null,
        Card(t('tabMap'), t('mapHint'),
          h('div', { className: 'pw-stats' },
            h(Stat, { label: t('notes'), value: fmtInt(tot.notes || 0) }),
            h(Stat, { label: t('tags'), value: fmtInt(tags.length) }),
            h(Stat, { label: t('dirs'), value: fmtInt(tot.dirs || 0) }),
            h(Stat, { label: t('orphan'), value: fmtInt(tot.orphans || 0) }),
            h(Stat, { label: t('breaks'), value: fmtInt(tot.breaks || 0) }),
            h(Stat, { label: t('stale'), value: fmtInt(stale.length) })),
          h('div', { className: 'pw-search' },
            h('input', {
              className: 'pw-input',
              value: P.mapQuery || '',
              placeholder: t('searchPh'),
              onChange: function (e) { P.onMapQuery(e.target.value); },
              onKeyDown: function (e) { if (e.key === 'Enter') P.onMapSearch(e.target.value); },
            }),
            h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onMapSearch(P.mapQuery || ''); } }, t('searchNotes')),
            P.flash ? h('span', { className: 'pw-flash' }, P.flash) : null)),
        hits
          ? Card(t('searchNotes') + ' · ' + fmtInt((hits.hits || []).length), t('searchHint'),
              (hits.hits || []).length
                ? h('ol', { className: 'pw-list' }, (hits.hits || []).map(function (n, i) {
                    return h('li', {
                      key: n.path,
                      className: 'pw-row pw-row-hit',
                      title: n.path || '',
                      onClick: function () { if (n.path) copyPath(n.path, P.done); },
                    },
                      h('span', { className: 'pw-row-i' }, String(i + 1).padStart(2, '0')),
                      h('span', { className: 'pw-row-t' }, String(n.title || '')),
                      h('span', { className: 'pw-row-tag' }, n.where === 'body' ? t('snippetHit') : String(n.where || '')),
                      h('span', { className: 'pw-row-v' }, fmtInt(n.words || 0)),
                      n.snippet ? h('span', { className: 'pw-row-snip' }, String(n.snippet)) : null);
                  }))
                : Empty(t('searchEmpty')),
              null)
          : null,
        Card(t('tagCloud'), t('tagHint'),
          tags.length
            ? h('div', { className: 'pw-cloud' },
                tags.map(function (x, i) {
                  const size = 12 + Math.round(4 * ((x.count || 0) / maxTag));
                  const on = P.mapTag && String(P.mapTag).toLowerCase() === String(x.tag).toLowerCase();
                  return h('button', {
                    key: 'tg' + i + x.tag,
                    className: 'pw-cloud-t' + (on ? ' is-on' : ''),
                    style: { fontSize: size + 'px' },
                    title: x.tag + ' · ' + fmtInt(x.count || 0),
                    onClick: function () { P.onMapTag(on ? '' : x.tag); },
                  }, String(x.tag));
                }))
            : Empty(t('noData'))),
        P.mapTag
          ? Card(t('tagNotesT') + ' · ' + t('tagPicked') + ' ' + P.mapTag, t('tagNotesHint'),
              (P.mapTagNotes || []).length
                ? Rows(P.mapTagNotes.map(function (x) {
                    return { key: x.path, title: x.title, path: x.path, tag: x.folder, value: fmtInt(x.words || 0) };
                  }), { empty: t('tagNotesEmpty'), done: P.done })
                : Empty(t('tagNotesEmpty')))
          : null,
        Card(t('stale'), t('staleHint'),
          Rows(
            stale.map(function (n) {
              return {
                key: n.path,
                title: n.title,
                path: n.path,
                tag: n.folder,
                value: fmtInt(n.daysAgo || 0) + ' ' + t('daysAgo'),
              };
            }),
            { empty: t('noData'), done: P.done }
          )),
        h('div', { className: 'pw-row-btns' },
          h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onExport('map'); } }, t('exportMap')),
          h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onMapCopy(); } }, t('mapCopy')),
          h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onWrite('map'); } }, t('writeVault')),
          P.flash ? h('span', { className: 'pw-flash' }, P.flash) : null),
        h('div', { className: 'pw-two' },
          Card(t('dirs'), '',
            dirs.length
              ? BarRows(dirs.map(function (d) {
                  return { key: d.folder, label: d.folder, value: d.words || 0, tip: fmtInt(d.notes || 0) + ' ' + t('notes') };
                }))
              : Empty(t('noData'))),
          Card(t('breaks'), '',
            Rows(
              breaks.slice(0, 20).map(function (b, i) {
                return { key: 'b' + i + b.path, title: String(b.from || '') + ' → ' + String(b.to || ''), path: b.path };
              }),
              { empty: t('noData'), done: P.done }
            ))),
        Card(t('orphan'), t('orphanHint'),
          Rows(
            orphans.map(function (n) {
              const sc0 = (n.health && n.health.score) || 0;
              return {
                key: n.path,
                title: n.title,
                path: n.path,
                tag: (n.health && n.health.grade ? n.health.grade + ' · ' : '') + n.folder,
                value: fmtInt(sc0),
              };
            }),
            { empty: t('noData'), done: P.done }
          )));
    }

    // ---- insight
    function viewInsight(P) {
      const g = ((P.d.views || {}).insight) || {};
      const hs = g.healthStats || { counts: {}, total: 0, average: 0 };
      const cnt = hs.counts || {};
      const grades = ['A', 'B', 'C', 'D'];
      const gradeRows = grades.map(function (id) {
        return {
          key: id,
          label: t('healthGrade' + id),
          value: cnt[id] || 0,
          cls: 'pw-grade-' + id,
          tip: t('healthGrade' + id) + ' · ' + fmtInt(cnt[id] || 0),
        };
      });
      const need = (cnt.C || 0) + (cnt.D || 0);
      return h('div', null,
        Card(t('healthBreakdown'), t('healthBreakdownHint'),
          h('div', { className: 'pw-stats' },
            h(Stat, { label: t('healthAvg'), value: fmtInt(hs.average || 0) + ' / 100' }),
            h(Stat, { label: t('healthGradeA'), value: fmtInt(cnt.A || 0) }),
            h(Stat, { label: t('healthGradeB'), value: fmtInt(cnt.B || 0) }),
            h(Stat, { label: t('healthNeed'), value: fmtInt(need) }),
            h(Stat, { label: t('healthDup'), value: fmtInt((g.similar || []).length) }),
            h(Stat, { label: t('healthT'), value: fmtInt(hs.total || 0) })),
          BarRows(gradeRows)),
        Card(t('healthFix'), t('healthFixHint'),
          Rows((g.health || []).map(function (x) {
            return {
              key: x.path,
              title: x.title,
              path: x.path,
              tag: x.grade + ' · ' + String(x.score),
              value: t('healthMeta', {
                w: fmtInt(x.words || 0),
                l: fmtInt(x.links || 0),
                i: fmtInt(x.inlinks || 0),
                d: fmtInt(x.age || 0),
              }),
            };
          }), { empty: t('noData'), done: P.done })),
        Card(t('hours'), t('hourHint'), HourBars(g.hours || hoursFromGrid(g.grid))),
        Card(t('gridT'), t('gridHint'), HourGrid(g.grid)),
        h('div', { className: 'pw-two' },
          Card(t('tags'), '', Chips((g.tags || []).map(function (x) {
            return { key: x.tag, label: x.tag, value: x.count, tip: x.tag + ' · ' + fmtInt(x.words || 0) + ' ' + t('words') };
          }))),
          Card(t('pairs'), '', Chips((g.pairs || []).map(function (x) {
            return { key: x.a + '|' + x.b, label: x.a + ' + ' + x.b, value: x.count };
          })))),
        Card(t('similar'), '',
          Rows((g.similar || []).map(function (x) {
            return { key: x.pathA + '|' + x.pathB, title: x.a + ' ≈ ' + x.b, path: x.pathA, tag: '≈ ' + String(x.score) + '%', value: '' };
          }), { empty: t('noData'), done: P.done })));
    }

    // ---- memo
    function viewMemo(P) {
      const all = P.memos || [];
      const q = String(P.memoQuery || '').trim().toLowerCase();
      const list = q
        ? all.filter(function (m) { return String(m.text || '').toLowerCase().indexOf(q) >= 0; })
        : all;
      const edit = P.memoEdit || null;
      const draft = P.draft || '';
      return h('div', null,
        Card(t('tabMemo'), t('memoHint'),
          h('div', { className: 'pw-memo-box' },
            h('textarea', {
              className: 'pw-memo-input',
              rows: 3,
              value: draft,
              placeholder: t('addMemo'),
              onChange: function (e) { P.onDraft(e.target.value); },
            }),
            h('div', { className: 'pw-row-btns' },
              h('button', { className: 'pw-btn pw-btn-primary', onClick: P.onAdd, disabled: !String(draft).trim() }, t('save')),
              P.flash ? h('span', { className: 'pw-flash' }, P.flash) : null))),
        Card(t('tabMemo') + ' · ' + fmtInt(list.length) + (q ? ' / ' + fmtInt(all.length) : ''), '',
          (P.memoCap && all.length >= P.memoCap)
            ? h('div', { className: 'pw-meta pw-memo-cap' }, t('memoCapWarn', { n: fmtInt(all.length), cap: fmtInt(P.memoCap) }))
            : null,
          h('div', { className: 'pw-search' },
            h('input', {
              className: 'pw-input',
              value: P.memoQuery || '',
              placeholder: t('memoSearchPh'),
              onChange: function (e) { P.onMemoQuery(e.target.value); },
            }),
            h('span', { className: 'pw-card-hint' }, t('memoSearch'))),
          list.length
            ? h('div', { className: 'pw-memos' },
                list.map(function (m) {
                  const on = !!edit && edit.id === m.id;
                  return h('div', { key: m.id, className: 'pw-memo' + (on ? ' is-edit' : '') },
                    on
                      ? h('div', null,
                          h('textarea', {
                            className: 'pw-memo-input',
                            rows: 3,
                            value: edit.text || '',
                            onChange: function (e) { P.onMemoEditText(e.target.value); },
                            onKeyDown: function (e) {
                              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) P.onMemoCommit();
                              if (e.key === 'Escape') P.onMemoCancel();
                            },
                          }),
                          h('div', { className: 'pw-row-btns' },
                            h('button', { className: 'pw-btn pw-btn-tiny pw-btn-primary', onClick: P.onMemoCommit }, t('memoSaveEdit')),
                            h('button', { className: 'pw-btn pw-btn-tiny', onClick: P.onMemoCancel }, t('memoCancel'))))
                      : h('div', { className: 'pw-memo-t' }, String(m.text || '')),
                    h('div', { className: 'pw-memo-f' },
                      h('span', { className: 'pw-memo-at' }, shortStamp(m.at)),
                      on
                        ? null
                        : h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onMemoEdit(m.id, m.text); } }, t('memoEdit')),
                      h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onDel(m.id); } }, t('del'))));
                }))
            : Empty(q ? t('memoNoHit') : t('memoEmpty'))),
        h('div', { className: 'pw-row-btns' },
          h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onExport('memo'); } }, t('exportMemo')),
          P.flash ? h('span', { className: 'pw-flash' }, P.flash) : null));
    }

    // ---- data
    function viewData(P) {
      const d = P.d;
      const s = P.summary || {};
      const sc = d.scan || {};
      const st = P.streak || {};
      const ms = ((d.views || {}).milestones) || {};
      const sd = P.settings || {};
      const w = sd.weights || {};
      const rows = [
        [t('filesT'), fmtInt((d.vault && d.vault.files) || sc.files || 0)],
        [t('scanMsT'), fmtInt(sc.ms || 0)],
        [t('truncatedT'), sc.truncated ? t('yesT') : t('noT')],
        [t('tooBigT'), fmtInt(sc.tooBig || 0)],
        [t('words'), fmtInt(s.words || 0)],
        [t('notes'), fmtInt(s.notes || 0)],
        [t('score'), fmtInt(s.score || 0) + ' / 120'],
        [t('active'), fmtInt(s.active || 0)],
        [t('days'), fmtInt(s.days || 0)],
        [t('bestDay'), ms.bestDay ? shortDay(ms.bestDay.key) + ' · ' + fmtInt(ms.bestDay.words || 0) : '-'],
        [t('focus'), s.focusSec
          ? fmtDur(s.focusSec) + (s.measuredDays
            ? ' · ' + t('focusMeasured') + ' ' + fmtInt(s.measuredDays) + ' / ' + fmtInt(s.days || 0)
            : ' · ' + t('focusEstimated'))
          : '-'],
        [t('streak'), fmtInt(st.current || 0) + ' / ' + fmtInt(st.best || 0)],
        [t('heat'), fmtInt((d.heat || []).length)],
      ];
      function numField(label, value, onCh, step) {
        return h('label', { className: 'pw-set-f' },
          h('span', null, label),
          h('input', {
            className: 'pw-input',
            type: 'number',
            step: step || 1,
            value: value,
            onChange: function (e) { onCh(e.target.value); },
          }));
      }
      function txtField(label, value, onCh) {
        return h('label', { className: 'pw-set-f' },
          h('span', null, label),
          h('input', {
            className: 'pw-input',
            type: 'text',
            value: value,
            onChange: function (e) { onCh(e.target.value); },
          }));
      }
      function boolField(label, value, onCh) {
        return h('label', { className: 'pw-set-f pw-set-bool' },
          h('input', {
            type: 'checkbox',
            checked: value === true,
            onChange: function (e) { onCh(e.target.checked); },
          }),
          h('span', null, label));
      }
      return h('div', null,
        Card(t('tabData'), t('dataHint'),
          h('div', { className: 'pw-stats' },
            h(Stat, { label: t('kpiTotal'), value: fmtInt(s.total || 0) }),
            h(Stat, { label: t('kpiNotes'), value: fmtInt((d.vault && d.vault.files) || sc.files || 0) }),
            h(Stat, { label: t('kpiDays'), value: fmtInt((d.days || []).length) }),
            h(Stat, { label: t('kpiScanned'), value: relStamp(sc.at) }),
            h(Stat, { label: t('kpiScanMs'), value: fmtInt(sc.ms || 0) + ' ms' })),
          h('table', { className: 'pw-table' },
            h('tbody', null,
              rows.map(function (r, i) {
                return h('tr', { key: 'r' + i }, h('th', null, String(r[0])), h('td', null, String(r[1])));
              })))),
        Card(t('formulaT'), t('formulaHint'),
          h('div', { className: 'pw-formula' },
            h('div', null, t('score') + ' = ' + t('words') + ' / ' + String(w.wordsPerPoint || 200)
              + ' + ' + t('formulaNotes') + ' x ' + String(w.note == null ? 2 : w.note)
              + ' + ' + t('formulaLinks') + ' x ' + String(w.link == null ? 1 : w.link)
              + ' + ' + t('formulaRev') + ' x ' + String(w.revision == null ? 1 : w.revision)),
            h('div', { className: 'pw-formula-cap' },
              t('formulaCap').replace('{n}', String(sd.scoreCap || 120)))),
          h('div', { className: 'pw-meta' }, t('formulaSrc'))),
        aiSettingsCard(P),
        Card(t('setT'), t('setHint'),
          h('div', { className: 'pw-set' },
            numField(t('setScoreCap'), sd.scoreCap, function (v) { P.onSetting('scoreCap', v); }),
            numField(t('setWords'), sd.maxWordsPerNote, function (v) { P.onSetting('maxWordsPerNote', v); }, 100),
            numField(t('setStale'), sd.staleDays, function (v) { P.onSetting('staleDays', v); }),
            numField(t('setRetention'), sd.retentionDays, function (v) { P.onSetting('retentionDays', v); }),
            numField(t('setSessionGap'), sd.sessionGapMin, function (v) { P.onSetting('sessionGapMin', v); }),
            txtField(t('setExclFolders'), sd.excludedFolders, function (v) { P.onSetting('excludedFolders', v); }),
            txtField(t('setExclFm'), sd.excludeFrontmatter, function (v) { P.onSetting('excludeFrontmatter', v); }),
            txtField(t('setDataFolder'), sd.dataFolder, function (v) { P.onSetting('dataFolder', v); })),
          h('div', { className: 'pw-meta' }, t('setExclHint')),
          h('div', { className: 'pw-meta' }, t('setDataFolderHint')),
          boolField(t('setTrackLive'), sd.trackLive !== false, function (v) { P.onSetting('trackLive', v); }),
          h('div', { className: 'pw-meta' }, t('setTrackLiveHint')),
          h('div', { className: 'pw-meta' }, t('focusHint')),
          h('div', { className: 'pw-set-s' }, t('setPrivT')),
          h('div', { className: 'pw-set' },
            boolField(t('setExportSettings'), sd.exportIncludeSettings, function (v) { P.onSetting('exportIncludeSettings', v); }),
            boolField(t('setBackupMemos'), sd.includeMemosInBackup, function (v) { P.onSetting('includeMemosInBackup', v); })),
          h('div', { className: 'pw-meta' }, t('setPrivHint')),
          h('div', { className: 'pw-set-s' }, t('setWeights')),
          h('div', { className: 'pw-set' },
            numField(t('wWords'), w.wordsPerPoint, function (v) { P.onWeight('wordsPerPoint', v); }, 10),
            numField(t('wNote'), w.note, function (v) { P.onWeight('note', v); }),
            numField(t('wLink'), w.link, function (v) { P.onWeight('link', v); }, 0.5),
            numField(t('wRev'), w.revision, function (v) { P.onWeight('revision', v); }, 0.5)),
          h('div', { className: 'pw-row-btns' },
            h('button', { className: 'pw-btn pw-btn-tiny', disabled: !!P.busy, onClick: P.onSettingsSave }, t('setSave')),
            P.settingsFlash ? h('span', { className: 'pw-flash' }, P.settingsFlash) : null)),
        h('div', { className: 'pw-row-btns' },
          h('button', { className: 'pw-btn pw-btn-tiny', onClick: P.onCopyJson }, t('copyJson')),
          h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onExport('csv'); } }, t('exportCsv')),
          h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onExport('json'); } }, t('exportBackup')),
          h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onShare('svg'); } }, t('shareCard')),
          h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { P.onShare('text'); } }, t('shareText')),
          h('button', { className: 'pw-btn pw-btn-tiny', disabled: !!P.busy, onClick: P.onRebuild }, t('rebuild')),
          P.flash ? h('span', { className: 'pw-flash' }, P.flash) : null));
    }

    function sharePayload(P) {
      const s = P.summary || {};
      const st = P.streak || {};
      const d = P.d || {};
      const today = ((d.views || {}).today || {});
      const bars = (d.days || []).slice(-30).map(function (x) { return { v: x.score || 0 }; });
      return {
        score: s.score || 0,
        active: s.active || 0,
        days: s.days || 0,
        words: s.words || 0,
        notes: s.notes || 0,
        streak: st.current || 0,
        best: st.best || 0,
        bestKey: (st.bestDay && st.bestDay.key) || '',
        range: String(d.range || ''),
        today: today.key || '',
        bars: bars,
      };
    }

    function shareCardSvg(p) {
      const W = 1080;
      const H = 1440;
      const parts = [];
      parts.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">');
      parts.push('<rect width="' + W + '" height="' + H + '" fill="#0f1216"/>');
      parts.push('<rect x="0" y="0" width="' + W + '" height="6" fill="#6fd3bd"/>');
      parts.push('<text x="72" y="140" fill="#6fd3bd" font-size="34" font-family="sans-serif">Pulsewright · 写作脉冲</text>');
      parts.push('<text x="72" y="330" fill="#e9ebef" font-size="210" font-weight="700" font-family="sans-serif">' + fmtInt(p.score) + '</text>');
      parts.push('<text x="76" y="386" fill="#98a1b0" font-size="34" font-family="sans-serif">/ 120 · ' + String(p.range || '') + '</text>');
      const cells = [
        ['活跃天数 ' + fmtInt(p.active), 72, 520],
        ['词数 ' + fmtCompact(p.words), 72, 596],
        ['笔记 ' + fmtInt(p.notes), 72, 672],
        ['连续 ' + fmtInt(p.streak) + ' 天', 72, 748],
      ];
      cells.forEach(function (c) {
        parts.push('<text x="' + c[1] + '" y="' + c[2] + '" fill="#e9ebef" font-size="40" font-family="sans-serif">' + c[0] + '</text>');
      });
      const bars = p.bars || [];
      const maxV = bars.reduce(function (a, b) { return Math.max(a, b.v || 0); }, 1);
      const bw = Math.floor((W - 144) / Math.max(1, bars.length));
      bars.forEach(function (b, i) {
        const hgt = Math.max(4, Math.round((b.v || 0) / maxV * 220));
        parts.push('<rect x="' + (72 + i * bw) + '" y="' + (1080 - hgt) + '" width="' + Math.max(6, bw - 8) + '" height="' + hgt + '" rx="4" fill="#6fd3bd" opacity="' + (0.35 + 0.65 * ((b.v || 0) / maxV)) + '"/>');
      });
      parts.push('<text x="72" y="1180" fill="#98a1b0" font-size="28" font-family="sans-serif">近 ' + fmtInt(bars.length) + ' 天</text>');
      parts.push('<text x="72" y="1330" fill="#98a1b0" font-size="26" font-family="sans-serif">' + (p.today ? '今天 ' + p.today : '') + '</text>');
      parts.push('</svg>');
      return parts.join('');
    }

    function shareText(p) {
      return [
        'Pulsewright · 写作脉冲',
        '区间 ' + String(p.range || '') + ' · 分数 ' + fmtInt(p.score) + ' / 120',
        '活跃 ' + fmtInt(p.active) + ' 天 · ' + fmtCompact(p.words) + ' 词 · ' + fmtInt(p.notes) + ' 篇',
        '连续 ' + fmtInt(p.streak) + ' 天 · 最长 ' + fmtInt(p.best) + ' 天' + (p.bestKey ? '（' + p.bestKey + '）' : ''),
        p.today ? '今天 ' + p.today : '',
      ].filter(Boolean).join('\n');
    }

    function weekCardSvg(wk) {
      const W = 1080;
      const H = 1440;
      const acc = '#6fd3bd';
      const fg = '#e9ebef';
      const dim = '#98a1b0';
      const cur = (wk && wk.now) || {};
      const prev = (wk && wk.prev) || {};
      const days = (wk && wk.days) || [];
      const parts = [];
      parts.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">');
      parts.push('<rect width="' + W + '" height="' + H + '" fill="#0f1216"/>');
      parts.push('<rect x="0" y="0" width="' + W + '" height="6" fill="' + acc + '"/>');
      parts.push('<text x="72" y="132" fill="' + acc + '" font-size="32" font-family="sans-serif">Pulsewright · 周报</text>');
      parts.push('<text x="72" y="206" fill="' + dim + '" font-size="30" font-family="sans-serif">' + String((wk && wk.label) || '') + '</text>');
      parts.push('<text x="72" y="410" fill="' + fg + '" font-size="176" font-weight="700" font-family="sans-serif">' + fmtInt(cur.words || 0) + '</text>');
      parts.push('<text x="78" y="500" fill="' + dim + '" font-size="30" font-family="sans-serif">词 · 上周 ' + fmtInt(prev.words || 0) + '</text>');
      const cells = [
        ['新建笔记', cur.notes || 0, prev.notes || 0],
        ['内链', cur.links || 0, prev.links || 0],
        ['修订', cur.revisions || 0, prev.revisions || 0],
        ['活跃天数', cur.active || 0, prev.active || 0],
      ];
      cells.forEach(function (c, i) {
        const x = 72 + (i % 2) * 470;
        const y = 606 + Math.floor(i / 2) * 118;
        parts.push('<text x="' + x + '" y="' + y + '" fill="' + dim + '" font-size="26" font-family="sans-serif">' + c[0] + '</text>');
        parts.push('<text x="' + x + '" y="' + (y + 54) + '" fill="' + fg + '" font-size="52" font-family="sans-serif">' + fmtInt(c[1]) + '</text>');
        parts.push('<text x="' + (x + 176) + '" y="' + (y + 54) + '" fill="' + dim + '" font-size="24" font-family="sans-serif">上周 ' + fmtInt(c[2]) + '</text>');
      });
      const maxV = days.reduce(function (a, b) { return Math.max(a, b.score || 0); }, 0) || 1;
      const bw = Math.floor((W - 144) / 7);
      days.forEach(function (d, i) {
        const v = d.score || 0;
        const hgt = Math.max(6, Math.round((v / maxV) * 300));
        parts.push('<rect x="' + (72 + i * bw + 8) + '" y="' + (1146 - hgt) + '" width="' + Math.max(10, bw - 20) + '" height="' + hgt + '" rx="6" fill="' + acc + '" opacity="' + (0.32 + 0.68 * (v / maxV)).toFixed(2) + '"/>');
        parts.push('<text x="' + (72 + i * bw + Math.floor(bw / 2)) + '" y="1182" fill="' + dim + '" font-size="24" text-anchor="middle" font-family="sans-serif">' + WEEK_LABELS[i] + '</text>');
      });
      parts.push('<text x="72" y="1330" fill="' + dim + '" font-size="26" font-family="sans-serif">Pulsewright · 写作脉冲</text>');
      parts.push('</svg>');
      return parts.join('');
    }


    // ---------------------------------------------------------------- v3.0.0 views: 下一步 + AI
    function viewThink(P) {
      const V = P.d.views || {};
      const th = V.think || {};
      const open = th.open || [];
      const drafts = th.drafts || [];
      const mom = th.momentum || { rising: [], falling: [], windowDays: 30 };
      const qs = P.aiQuestions;
      const cfg = P.aiCfg;
      return h('div', null,
        Card(t('thinkOpenT'), t('thinkOpenHint'),
          open.length
            ? h('div', null, open.slice(0, 16).map(function (q, i) {
                return h('div', { key: 'o' + i, className: 'pw-pick', title: q.path || '', onClick: function () { if (q.path) copyPath(q.path, P.done); } },
                  h('div', { className: 'pw-pick-meta' },
                    h('span', { className: 'pw-echo-tag' }, q.kind === 'question' ? t('thinkQuestion') : 'TODO'),
                    h('span', null, t('thinkDays', { n: fmtInt(q.daysAgo || 0) })),
                    h('span', { className: 'pw-pick-path' }, String(q.title || ''))),
                  h('div', { className: 'pw-pick-t' }, String(q.text || '')));
              }))
            : Empty(t('thinkOpenEmpty'))),
        Card(t('thinkDraftsT'), t('thinkDraftsHint'),
          drafts.length
            ? h('div', null, drafts.map(function (d, i) {
                return h('div', { key: 'd' + i, className: 'pw-pick', title: d.path || '', onClick: function () { if (d.path) copyPath(d.path, P.done); } },
                  h('div', { className: 'pw-pick-meta' },
                    h('span', null, t('thinkWords', { w: fmtInt(d.words || 0) })),
                    h('span', null, t('thinkDays', { n: fmtInt(d.daysAgo || 0) })),
                    h('span', { className: 'pw-pick-path' }, String(d.folder || ''))),
                  h('div', { className: 'pw-pick-t' }, String(d.title || '')));
              }))
            : Empty(t('thinkDraftsEmpty'))),
        Card(t('thinkMomT'), t('thinkMomHint', { n: fmtInt(mom.windowDays || 30) }),
          (mom.rising || []).length || (mom.falling || []).length
            ? h('div', null,
                (mom.rising || []).length ? h('div', { className: 'pw-tag-row' },
                  h('span', { className: 'pw-meta' }, t('thinkRising') + ' '),
                  mom.rising.map(function (r, i) {
                    return h('span', { key: 'r' + i, className: 'pw-chip is-on' }, '#' + r.tag + ' ' + r.before + '→' + r.now);
                  })) : null,
                (mom.falling || []).length ? h('div', { className: 'pw-tag-row' },
                  h('span', { className: 'pw-meta' }, t('thinkFalling') + ' '),
                  mom.falling.map(function (r, i) {
                    return h('span', { key: 'f' + i, className: 'pw-chip' }, '#' + r.tag + ' ' + r.before + '→' + r.now);
                  })) : null)
            : Empty(t('thinkMomEmpty'))),
        Card(t('thinkAskT'), t('thinkAskHint'),
          !cfg || !cfg.ready
            ? h('div', { className: 'pw-meta' }, t('thinkAskNeedCfg'))
            : h('div', null,
                h('div', { className: 'pw-row-btns' },
                  h('button', { className: 'pw-btn pw-btn-tiny', disabled: P.aiBusy === 'ask', onClick: P.onAiAsk }, P.aiBusy === 'ask' ? t('thinkAsking') : t('thinkAskBtn'))),
                qs && qs.ok && (qs.questions || []).length
                  ? h('ol', { className: 'pw-ai-qs' }, qs.questions.map(function (q, i) {
                      return h('li', { key: 'q' + i }, String(q));
                    }))
                  : (qs && qs.ok ? h('div', { className: 'pw-meta' }, t('thinkAskEmpty')) : null),
                qs && qs.error ? h('div', { className: 'pw-meta' }, String(qs.error)) : null)));
    }

    function aiReviewCard(P) {
      const cfg = P.aiCfg;
      if (!cfg) return null;
      const rv = P.aiReview;
      const busy = P.aiBusy === 'review';
      return Card(t('aiT'), t('aiHint'),
        !cfg.ready
          ? h('div', { className: 'pw-meta' }, t('aiNotCfg'))
          : h('div', null,
              h('div', { className: 'pw-row-btns' },
                h('button', { className: 'pw-btn pw-btn-tiny' + (P.aiPeriod === 'week' ? ' is-on' : ''), onClick: function () { P.onAiPeriod('week'); } }, t('aiPeriodWeek')),
                h('button', { className: 'pw-btn pw-btn-tiny' + (P.aiPeriod === 'month' ? ' is-on' : ''), onClick: function () { P.onAiPeriod('month'); } }, t('aiPeriodMonth')),
                h('button', { className: 'pw-btn pw-btn-tiny' + (P.aiTone === 'plain' ? ' is-on' : ''), onClick: function () { P.onAiTone('plain'); } }, t('aiTonePlain')),
                h('button', { className: 'pw-btn pw-btn-tiny' + (P.aiTone === 'coach' ? ' is-on' : ''), onClick: function () { P.onAiTone('coach'); } }, t('aiToneCoach')),
                h('button', { className: 'pw-btn pw-btn-tiny' + (P.aiTone === 'sharp' ? ' is-on' : ''), onClick: function () { P.onAiTone('sharp'); } }, t('aiToneSharp'))),
              h('div', { className: 'pw-row-btns' },
                h('label', { className: 'pw-set-f pw-set-bool' },
                  h('input', { type: 'checkbox', checked: P.aiWithTitles !== false, onChange: function (e) { P.onAiWithTitles(!!e.target.checked); } }),
                  h('span', null, t('aiWithTitles'))),
                h('button', { className: 'pw-btn pw-btn-tiny is-on', disabled: busy, onClick: P.onAiReview }, busy ? t('aiReviewing') : t('aiReviewBtn'))),
              rv && rv.ok
                ? h('div', { className: 'pw-ai-out' },
                    h('div', { className: 'pw-meta' }, String(rv.model || '') + ' · ' + String(String(rv.text || '').length) + ' chars'),
                    h('pre', { className: 'pw-ai-text' }, String(rv.text || '')),
                    h('div', { className: 'pw-row-btns' },
                      h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { copyPath(String(rv.text || ''), P.done); } }, t('aiCopy')),
                      h('button', { className: 'pw-btn pw-btn-tiny', disabled: P.aiBusy === 'save', onClick: P.onAiSaveNote }, t('aiSaveNote'))))
                : (rv && rv.error ? h('div', { className: 'pw-meta' }, String(rv.error)) : null)));
    }

    function aiSettingsCard(P) {
      const cfg = P.aiCfg;
      const draft = P.aiDraft || { baseUrl: '', model: '', apiKey: '', preset: '' };
      const busy = !!P.aiBusy;
      function fld(label, value, placeholder, onChange, type) {
        return h('label', { className: 'pw-set-f' },
          h('span', null, label),
          h('input', {
            className: 'pw-input',
            type: type || 'text',
            value: value || '',
            placeholder: placeholder || '',
            onChange: function (e) { onChange(e.target.value); },
          }));
      }
      return Card(t('aiSetT'), t('aiSetHint'),
        h('div', { className: 'pw-set' },
          h('label', { className: 'pw-set-f' },
            h('span', null, t('aiPreset')),
            h('select', {
              className: 'pw-input',
              value: draft.preset || '',
              onChange: function (e) { P.onAiPreset(e.target.value); },
            },
              h('option', { value: '' }, '—'),
              ((cfg && cfg.presets) || []).map(function (pr) { return h('option', { key: pr.id, value: pr.id }, pr.name); }))),
          fld(t('aiBaseUrl'), draft.baseUrl, 'https://api.deepseek.com/v1', function (v) { P.onAiDraft('baseUrl', v); }),
          fld(t('aiModel'), draft.model, 'deepseek-chat', function (v) { P.onAiDraft('model', v); }),
          fld(t('aiKey'), draft.apiKey, cfg && cfg.hasKey ? t('aiKeySaved', { n: cfg.keyTail || '' }) : t('aiKeyHint'), function (v) { P.onAiDraft('apiKey', v); }, 'password')),
        h('div', { className: 'pw-row-btns' },
          h('button', { className: 'pw-btn pw-btn-tiny', disabled: busy, onClick: P.onAiSaveCfg }, t('aiSave')),
          h('button', { className: 'pw-btn pw-btn-tiny', disabled: busy || !(cfg && cfg.ready), onClick: P.onAiTest }, P.aiBusy === 'test' ? t('aiTesting') : t('aiTest')),
          h('button', { className: 'pw-btn pw-btn-tiny', disabled: busy || !(cfg && cfg.hasKey), onClick: P.onAiClearKey }, t('aiClearKey'))),
        P.aiFlash ? h('div', { className: 'pw-meta' }, String(P.aiFlash)) : null,
        h('div', { className: 'pw-meta' }, t('aiRisk')));
    }

    const VIEWS = {
      today: viewToday, lanes: viewLanes, board: viewBoard, strata: viewStrata, moon: viewMoon,
      year: viewYear, review: viewReview, think: viewThink, map: viewMap, insight: viewInsight, memo: viewMemo, data: viewData,
    };

    // ---------------------------------------------------------------- page
    function Page(props) {
      const [state, setState] = React.useState({ status: 'loading', data: null, error: '' });
      const [range, setRange] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [flash, setFlash] = React.useState('');
      const [showVault, setShowVault] = React.useState(false);
      const [vaultDraft, setVaultDraft] = React.useState('');
      const [tab, setTab] = React.useState((props && props.tab) || 'today');
      const [memos, setMemos] = React.useState(null);
      const [memoCap, setMemoCap] = React.useState(0);
      const [memoDraft, setMemoDraft] = React.useState('');
      const [memoQuery, setMemoQuery] = React.useState('');
      const [memoEdit, setMemoEdit] = React.useState(null);
      const [dayKey, setDayKey] = React.useState('');
      const [dayData, setDayData] = React.useState(null);
      const [mapQuery, setMapQuery] = React.useState('');
      const [mapHits, setMapHits] = React.useState(null);
      const [mapTag, setMapTag] = React.useState('');
      const [mapTagNotes, setMapTagNotes] = React.useState([]);
      const [laneText, setLaneText] = React.useState('');
      const [laneFlash, setLaneFlash] = React.useState('');
      const [laneSnoozed, setLaneSnoozed] = React.useState(false);
      const [laneEdit, setLaneEdit] = React.useState(false);
      const laneInit = React.useRef(false);
      const [settingsDraft, setSettingsDraft] = React.useState(null);
      const [settingsFlash, setSettingsFlash] = React.useState('');
      const [yearPick, setYearPick] = React.useState(String(new Date().getFullYear()));
      const [heatMetric, setHeatMetric] = React.useState((props && props.heatMetric) || 'score');
      const [weekOff, setWeekOff] = React.useState(0);
      const [weekData, setWeekData] = React.useState(null);
      const [moonOff, setMoonOff] = React.useState(0);
      const [moonData, setMoonData] = React.useState(null);
      const moonTried = React.useRef(false);
      const weekTried = React.useRef(false);
      const weekFellBack = React.useRef(false);
      const [aiCfg, setAiCfg] = React.useState(null);
      const [aiDraft, setAiDraft] = React.useState(null);
      const [aiFlash, setAiFlash] = React.useState('');
      const [aiBusy, setAiBusy] = React.useState('');
      const [aiReview, setAiReview] = React.useState(null);
      const [aiQuestions, setAiQuestions] = React.useState(null);
      const [aiPeriod, setAiPeriod] = React.useState('week');
      const [aiTone, setAiTone] = React.useState('plain');
      const [aiWithTitles, setAiWithTitles] = React.useState(true);
      const aiTried = React.useRef(false);

      const alive = React.useRef(true);
      // 库变动轮询：stamp 变了就软刷新，用户不用自己点刷新
      const stampRef = React.useRef(0);
      const busyRef = React.useRef(false);
      const loadRef = React.useRef(null);

      React.useEffect(function () {
        return function () { alive.current = false; };
      }, []);

      React.useEffect(function () { busyRef.current = busy; }, [busy]);

      // 正在编辑（赛道文本框 / 库路径 / 设置抽屉）时不让轮询刷新，否则 load() 里的
      // setLaneText / setVaultDraft 会把用户打到一半的字覆盖掉
      const editingRef = React.useRef(false);
      React.useEffect(function () {
        editingRef.current = !!(laneEdit || showVault || settingsDraft);
      }, [laneEdit, showVault, settingsDraft]);

      function load(nextRange, force, quiet) {
        const target = nextRange === undefined ? range : nextRange;
        let url = API + '/pulse';
        if (target) url += '?range=' + encodeURIComponent(target);
        if (force) url += (url.indexOf('?') >= 0 ? '&' : '?') + 'force=1';
        // quiet 只给轮询用：后台软刷新不该闪 loading，也不该把用户打到一半的草稿顶掉
        if (!quiet) setBusy(true);
        fetch(url, { headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (json) {
            if (!alive.current) return;
            setState({ status: 'ready', data: json, error: '' });
            if (!quiet) {
              setVaultDraft((json && json.vault && json.vault.path) || '');
              setLaneText(String((json && json.lanesText) || ''));
            }
            if (!laneInit.current) {
              laneInit.current = true;
              setLaneEdit(!String((json && json.lanesText) || '').trim());
            }
            const yrs = ((json && json.views && json.views.yearAll) || []).map(function (b) { return String(b.year); });
            if (yrs.length) {
              setYearPick(function (prev) { return yrs.indexOf(prev) >= 0 ? prev : yrs[yrs.length - 1]; });
            }
            if (!quiet) setBusy(false);
            notifyFoot();
          })
          .catch(function (err) {
            if (!alive.current) return;
            // 软刷新失败保持上一份数据，别把已经看到的页面换成错误页
            if (quiet) return;
            setState({ status: 'error', data: null, error: String((err && err.message) || err) });
            setBusy(false);
          });
      }

      // 每次渲染刷新一次引用：轮询 effect 不重建，但拿到的永远是最新的 range / load
      React.useEffect(function () { loadRef.current = load; });

      // 20 秒问一次宿主「库动过没」。不读盘、不扫库，只在 stamp 变了才重拉整份 payload。
      // 页面在后台时跳过：切回来那一下会补一次，没必要在隐藏标签页里跑循环。
      React.useEffect(function () {
        if (typeof window === 'undefined' || typeof window.setInterval !== 'function') return undefined;
        let stopped = false;
        function probe() {
          if (stopped || !alive.current) return;
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
          if (busyRef.current || editingRef.current) return;
          fetch(API + '/stamp', { headers: { accept: 'application/json' } })
            .then(function (r) { return r.json(); })
            .then(function (j) {
              if (stopped || !alive.current || !j || !j.ok) return;
              const st = Number(j.stamp) || 0;
              if (!st || st === stampRef.current) { stampRef.current = st; return; }
              stampRef.current = st;
              if (loadRef.current) loadRef.current(undefined, false, true);
            })
            .catch(function () { /* 探针失败不打断阅读，下一轮再试 */ });
        }
        probe();
        const timer = window.setInterval(probe, 20000);
        window.addEventListener('focus', probe);
        return function () {
          stopped = true;
          window.clearInterval(timer);
          window.removeEventListener('focus', probe);
        };
      }, []);

      React.useEffect(function () {
        let saved = null;
        try { saved = JSON.parse(window.localStorage.getItem('pulsewright:view') || 'null'); } catch (err) { saved = null; }
        if (saved && saved.tab && TABS.indexOf(saved.tab) >= 0) setTab(saved.tab);
        const keep = saved && saved.range ? saved.range : null;
        if (keep) setRange(keep);
        load(keep, false);
      }, []);

      React.useEffect(function () {
        try {
          window.localStorage.setItem('pulsewright:view', JSON.stringify({ tab: tab, range: range || '' }));
        } catch (err) { /* 无本地存储时静默 */ }
      }, [tab, range]);

      function openDay(key) {
        if (!key) return;
        setDayKey(key);
        setDayData(null);
        fetch(API + '/day?key=' + encodeURIComponent(key), { headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (j) { if (alive.current && j && j.ok) setDayData(j); })
          .catch(function () { if (alive.current) setDayData(null); });
      }

      function searchMap(q) {
        const text = String(q || '').trim();
        if (!text) { setMapHits(null); return; }
        fetch(API + '/search?q=' + encodeURIComponent(text) + '&limit=30', { headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (j) { if (alive.current && j && j.ok) setMapHits(j); })
          .catch(function () { if (alive.current) setMapHits({ hits: [] }); });
      }

      function loadWeek(off, autoFallback) {
        const o = Math.max(-260, Math.min(0, Number(off) || 0));
        weekTried.current = true;
        fetch(API + '/week?offset=' + o, { headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            if (!(j && j.ok && j.start && j.now)) return;
            const cur = j.now;
            const idle = !cur.words && !cur.notes && !cur.links && !cur.active;
            // 周一早上进页面时本周还是空的，自动退到上一周，别让人对着一张 0 卡片发呆
            if (autoFallback && o === 0 && idle && !weekFellBack.current) {
              weekFellBack.current = true;
              loadWeek(-1, false);
              return;
            }
            setWeekData(j);
            setWeekOff(o);
          })
          .catch(function () { /* 取不到就保持上一份，不打断阅读 */ });
      }

      React.useEffect(function () {
        if (tab !== 'review' || weekTried.current) return;
        loadWeek(0, true);
      }, [tab]);

      function loadMoon(off) {
        const o = Math.max(-240, Math.min(240, Number(off) || 0));
        moonTried.current = true;
        fetch(API + '/moon?offset=' + o, { headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            if (!(j && j.ok && j.cells)) return;
            setMoonData(j);
            setMoonOff(o);
          })
          .catch(function () { /* 取不到就保持上一个月 */ });
      }

      React.useEffect(function () {
        if (tab !== 'moon' || moonTried.current) return;
        loadMoon(0);
      }, [tab]);

      function loadAi() {
        fetch(API + '/ai', { headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            if (!(j && j.ok && j.ai)) return;
            setAiCfg(j.ai);
            setAiDraft(function (cur) { return cur || { baseUrl: j.ai.baseUrl || '', model: j.ai.model || '', apiKey: '', preset: '' }; });
          })
          .catch(function () { /* 取不到就当作没配 */ });
      }

      React.useEffect(function () {
        if (aiTried.current) return;
        aiTried.current = true;
        loadAi();
      }, []);

      function aiSaveConfig() {
        const draft = aiDraft || { baseUrl: '', model: '', apiKey: '' };
        setAiBusy('save');
        setAiFlash('');
        fetch(API + '/ai', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ baseUrl: draft.baseUrl || '', model: draft.model || '', apiKey: draft.apiKey || undefined }),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setAiBusy('');
            if (j && j.ok && j.ai) {
              setAiCfg(j.ai);
              setAiDraft({ baseUrl: j.ai.baseUrl || '', model: j.ai.model || '', apiKey: '', preset: '' });
              setAiFlash(t('aiCfgSaved'));
              setTimeout(function () { if (alive.current) setAiFlash(''); }, 2200);
            } else setAiFlash(t('aiFailed'));
          })
          .catch(function () { if (alive.current) { setAiBusy(''); setAiFlash(t('aiFailed')); } });
      }

      function aiClearKey() {
        setAiBusy('save');
        fetch(API + '/ai', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ clearKey: true }),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setAiBusy('');
            if (j && j.ok && j.ai) setAiCfg(j.ai);
          })
          .catch(function () { if (alive.current) setAiBusy(''); });
      }

      function aiTest() {
        setAiBusy('test');
        setAiFlash('');
        fetch(API + '/ai/test', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setAiBusy('');
            if (j && j.ok) setAiFlash(t('aiTestOk', { ms: String(j.ms || 0) }) + (j.model ? ' · ' + j.model : ''));
            else setAiFlash((j && j.error) || t('aiFailed'));
          })
          .catch(function () { if (alive.current) { setAiBusy(''); setAiFlash(t('aiFailed')); } });
      }

      function aiReviewRun() {
        setAiBusy('review');
        setAiReview(null);
        fetch(API + '/ai/review', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ period: aiPeriod, tone: aiTone, withTitles: aiWithTitles }),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setAiBusy('');
            setAiReview(j || { ok: false, error: t('aiFailed') });
          })
          .catch(function (e) { if (alive.current) { setAiBusy(''); setAiReview({ ok: false, error: String((e && e.message) || e) }); } });
      }

      function aiSaveNote() {
        const rv = aiReview;
        if (!rv || !rv.ok || !rv.text) return;
        setAiBusy('save');
        fetch(API + '/ai/save', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ text: rv.text, model: rv.model || '', title: '' }),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setAiBusy('');
            if (j && j.ok) {
              setFlash(t('aiNoteSaved', { path: String(j.path || '') }));
              setTimeout(function () { if (alive.current) setFlash(''); }, 2600);
            } else setFlash((j && j.error) || t('aiFailed'));
          })
          .catch(function () { if (alive.current) setAiBusy(''); });
      }

      function aiAsk() {
        setAiBusy('ask');
        setAiQuestions(null);
        fetch(API + '/ai/questions', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ withTitles: aiWithTitles }),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setAiBusy('');
            setAiQuestions(j || { ok: false, error: t('aiFailed') });
          })
          .catch(function (e) { if (alive.current) { setAiBusy(''); setAiQuestions({ ok: false, error: String((e && e.message) || e) }); } });
      }

      function saveLanes() {
        setBusy(true);
        setLaneFlash('');
        fetch(API + '/lanes', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ text: laneText }),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setBusy(false);
            if (j && j.ok) {
              setState({ status: 'ready', data: j, error: '' });
              setLaneText(String(j.lanesText || ''));
              setLaneEdit(false);
              setLaneFlash(t('saved'));
            } else {
              setLaneFlash(t('failed'));
            }
            setTimeout(function () { if (alive.current) setLaneFlash(''); }, 1800);
          })
          .catch(function () { if (alive.current) { setBusy(false); setLaneFlash(t('failed')); } });
      }

      function saveText(name, text) {
        try {
          const blob = new Blob([String(text || '')], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = name || 'pulsewright.txt';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
          setFlash(t('exported', { name: name || '' }));
          setTimeout(function () { if (alive.current) setFlash(''); }, 2400);
        } catch (err) {
          setFlash(String((err && err.message) || err));
        }
      }

      function onExport(kind, year) {
        let url = API + '/export?kind=' + encodeURIComponent(kind);
        if (kind === 'year') url += '&year=' + encodeURIComponent(year || new Date().getFullYear());
        setBusy(true);
        fetch(url, { headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setBusy(false);
            if (j && j.ok) saveText(j.name, j.text);
            else setFlash(t('failed'));
          })
          .catch(function () { if (alive.current) { setBusy(false); setFlash(t('failed')); } });
      }

      function onShare(what) {
        const p = sharePayload(P);
        if (what === 'text') {
          const text = shareText(p);
          try {
            navigator.clipboard.writeText(text).then(function () { setFlash(t('shareCopied')); }, function () { saveText('Pulsewright-分享.txt', text); });
          } catch (err) {
            saveText('Pulsewright-分享.txt', text);
          }
          setTimeout(function () { if (alive.current) setFlash(''); }, 2000);
          return;
        }
        saveText('Pulsewright-分享-' + String(p.today || p.range || 'card') + '.svg', shareCardSvg(p));
      }

      // 悬停气泡：把原生 title 迁到 data-tip，原生要等 1~2 秒且压不住长文本
      React.useEffect(function () {
        if (typeof document === 'undefined' || !document.addEventListener) return undefined;
        var tipEl = null;
        function tipNode() {
          if (tipEl && tipEl.parentNode) return tipEl;
          var host = document.querySelector('.pw-root') || document.body;
          tipEl = host.querySelector('.pw-tip');
          if (!tipEl) {
            tipEl = document.createElement('div');
            tipEl.className = 'pw-tip';
            host.appendChild(tipEl);
          }
          return tipEl;
        }
        function hideTip() {
          if (tipEl && tipEl.className.indexOf('is-on') >= 0) tipEl.className = 'pw-tip';
        }
        function textOfTarget(ev) {
          var el = ev.target;
          while (el && el !== document.body) {
            if (el.getAttribute) {
              var t = el.getAttribute('data-tip') || el.getAttribute('title') || '';
              if (t) {
                if (el.getAttribute('title')) {
                  el.setAttribute('data-tip', t);
                  el.removeAttribute('title');
                }
                return { el: el, text: t };
              }
            }
            el = el.parentNode;
          }
          return null;
        }
        function place(t, ev) {
          var pad = 12;
          var vw = (typeof window !== 'undefined' && window.innerWidth) || 1024;
          var vh = (typeof window !== 'undefined' && window.innerHeight) || 768;
          var r = t.getBoundingClientRect();
          var x = ev.clientX + pad;
          var y = ev.clientY + pad + 4;
          if (x + r.width + pad > vw) x = Math.max(pad, ev.clientX - r.width - pad);
          if (y + r.height + pad > vh) y = Math.max(pad, ev.clientY - r.height - pad - 4);
          t.style.left = Math.round(x) + 'px';
          t.style.top = Math.round(y) + 'px';
        }
        function onOver(ev) {
          var hit = textOfTarget(ev);
          if (!hit) { hideTip(); return; }
          var t = tipNode();
          var vw = (typeof window !== 'undefined' && window.innerWidth) || 1024;
          t.style.maxWidth = Math.min(260, vw - 24) + 'px';
          t.textContent = hit.text;
          t.className = 'pw-tip is-on';
          place(t, ev);
        }
        function onMove(ev) {
          if (tipEl && tipEl.className.indexOf('is-on') >= 0) place(tipEl, ev);
        }
        function onOut(ev) {
          if (ev && ev.target && ev.relatedTarget && ev.target.contains && ev.target.contains(ev.relatedTarget)) return;
          hideTip();
        }
        document.addEventListener('mouseover', onOver, true);
        document.addEventListener('mousemove', onMove, true);
        document.addEventListener('mouseout', onOut, true);
        document.addEventListener('scroll', hideTip, true);
        return function () {
          document.removeEventListener('mouseover', onOver, true);
          document.removeEventListener('mousemove', onMove, true);
          document.removeEventListener('mouseout', onOut, true);
          document.removeEventListener('scroll', hideTip, true);
          hideTip();
        };
      }, []);

      React.useEffect(function () {
        function onKey(ev) {
          if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey) return;
          const el = ev.target || {};
          const tag = String(el.tagName || '').toUpperCase();
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) return;
          const k = ev.key;
          if (k === '[' || k === ']') {
            const i = TABS.indexOf(tab);
            const n = TABS.length;
            const nx = k === ']' ? (i + 1) % n : (i - 1 + n) % n;
            setTab(TABS[nx]);
            ev.preventDefault();
            return;
          }
          if (k === ',' || k === '.') {
            const ids = (((state.data || {}).ranges) || []).map(function (r) { return r.id; });
            const list = ids.concat([null]);
            const cur = range == null ? list.length - 1 : ids.indexOf(range);
            const at = cur < 0 ? list.length - 1 : cur;
            const step = k === '.' ? 1 : -1;
            pick(list[(at + step + list.length) % list.length]);
            ev.preventDefault();
            return;
          }
          if (k === 'Escape') {
            setFlash('');
            setShowVault(false);
          }
        }
        if (typeof window === 'undefined' || !window || !window.addEventListener) return undefined;
        window.addEventListener('keydown', onKey);
        return function () { window.removeEventListener('keydown', onKey); };
      }, [tab, range, state.data]);

      // 切页时清掉残留气泡（否则上一页的气泡会挂在屏幕上）
      React.useEffect(function () {
        if (typeof document === 'undefined' || !document.querySelector) return;
        var t = document.querySelector('.pw-tip');
        if (t) t.className = 'pw-tip';
      }, [tab]);

      function pick(id) {
        setRange(id);
        load(id, false);
      }

      function saveVault() {
        setBusy(true);
        fetch(API + '/vault', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ path: vaultDraft }),
        })
          .then(function (r) { return r.json(); })
          .then(function () {
            if (!alive.current) return;
            setBusy(false);
            setFlash(t('saved'));
            setRange(null);
            load(null, true);
            setTimeout(function () { if (alive.current) setFlash(''); }, 2200);
          })
          .catch(function () { if (alive.current) setBusy(false); });
      }

      function done() {
        setFlash(t('copied'));
        setTimeout(function () { if (alive.current) setFlash(''); }, 1600);
      }

      function loadMemos() {
        fetch(API + '/memos', { headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (j) { if (alive.current && j && j.ok) { setMemos(j.memos || []); if (j.cap) setMemoCap(Number(j.cap) || 0); } })
          .catch(function () { if (alive.current) setMemos([]); });
      }

      React.useEffect(function () {
        if (tab !== 'memo' || memos) return;
        loadMemos();
      }, [tab]);

      function postMemo(action, id, text) {
        setBusy(true);
        fetch(API + '/memos', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action: action, id: id, text: text }),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            if (j && j.ok) { setMemos(j.memos || []); if (j.cap) setMemoCap(Number(j.cap) || 0); }
            setBusy(false);
          })
          .catch(function () { if (alive.current) setBusy(false); });
      }

      const data = state.data;
      // 画风是纯派生值：真值来自 payload.settings，点击后先本地替换再落库，
      // 不重扫（settingsKey 里没有它），所以切一次是瞬时的。
      const SCENE_ORDER = ['pixel', 'ink', 'mono', 'star'];
      const scene = (data && data.settings && data.settings.sceneStyle) || 'pixel';
      // 材质同样是纯派生值：先本地换皮再落库，不重扫、不写库
      const mat = (data && data.settings && data.settings.materialStyle) || 'frosted';

      function onMaterial() {
        const next = mat === 'acrylic' ? 'frosted' : 'acrylic';
        setState(function (cur) {
          if (!cur || !cur.data) return cur;
          const st = Object.assign({}, cur.data.settings || {}, { materialStyle: next });
          return Object.assign({}, cur, { data: Object.assign({}, cur.data, { settings: st }) });
        });
        fetch(API + '/material', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ material: next }),
        }).catch(function () { /* 落库失败只影响下次打开 */ });
      }

      function onScene() {
        const i = SCENE_ORDER.indexOf(scene);
        const next = SCENE_ORDER[(i + 1) % SCENE_ORDER.length];
        setState(function (cur) {
          if (!cur || !cur.data) return cur;
          const st = Object.assign({}, cur.data.settings || {}, { sceneStyle: next });
          return Object.assign({}, cur, { data: Object.assign({}, cur.data, { settings: st }) });
        });
        fetch(API + '/scene', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ scene: next }),
        }).catch(function () { /* 落库失败只影响下次打开，当次观感已经切了 */ });
      }

      const header = h('div', { className: 'pw-head' },
        h('div', { className: 'pw-brand' },
          h(Mark, { size: 20 }),
          h('div', null,
            h('div', { className: 'pw-title' }, t('title')),
            h('div', {
              className: 'pw-sub',
              title: (data && data.vault && data.vault.path) || '',
            }, shortVault(data && data.vault && data.vault.path) || t('subtitle')))),
        h('div', { className: 'pw-head-right' },
          data ? h('span', { className: 'pw-meta' }, t('files', { n: (data.vault && data.vault.files) || 0 })) : null,
          data && data.scan ? h('span', { className: 'pw-meta' }, t('scanMs', { n: data.scan.ms || 0 })) : null,
          data && data.demo ? h('span', { className: 'pw-demo-badge', title: t('demoHint') }, t('demoBadge')) : null,
          data && data.demo ? h('button', {
            className: 'pw-btn pw-btn-tiny',
            onClick: function () { onDemo(false); },
          }, t('demoOff')) : null,
          h('button', {
            className: 'pw-btn pw-btn-tiny',
            onClick: onScene,
            title: t('sceneHint'),
          }, t('scene.' + scene)),
          h('button', {
            className: 'pw-btn pw-btn-tiny',
            onClick: onMaterial,
            title: t('matHint'),
          }, t('mat.' + mat)),
          h('button', {
            className: 'pw-btn' + (busy ? ' is-busy' : ''),
            onClick: function () { load(undefined, true); },
            disabled: busy,
          }, busy ? t('scanning') : t('refresh'))));

      if (state.status === 'loading' && !data) {
        return h('div', { className: 'pw-root', 'data-scene': scene, 'data-mat': mat },
          h('style', { 'data-pulsewright': 'styles' }, CSS),
          header,
          h('div', { className: 'pw-note pw-pad' }, t('loading')));
      }
      if (state.status === 'error' && !data) {
        return h('div', { className: 'pw-root', 'data-scene': scene, 'data-mat': mat },
          h('style', { 'data-pulsewright': 'styles' }, CSS),
          header,
          h('div', { className: 'pw-note pw-pad' },
            t('failed') + (state.error ? ' · ' + state.error : ''),
            h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { load(undefined, true); } }, t('retry'))));
      }
      if (data && data.ok === false) {
        return h('div', { className: 'pw-root', 'data-scene': scene, 'data-mat': mat },
          h('style', { 'data-pulsewright': 'styles' }, CSS),
          header,
          h('div', { className: 'pw-pad' },
            h('div', { className: 'pw-emptybox' },
              h('div', { className: 'pw-empty-t' }, t('emptyVault')),
              h('div', { className: 'pw-empty-s' }, t('settingsHint')),
              h('input', {
                className: 'pw-input',
                value: vaultDraft,
                placeholder: 'D:\\path\\to\\vault',
                onChange: function (e) { setVaultDraft(e.target.value); },
                onKeyDown: function (e) { if (e.key === 'Enter') saveVault(); },
              }),
              h('button', { className: 'pw-btn pw-btn-primary', onClick: saveVault }, t('save')),
              flash ? h('span', { className: 'pw-flash' }, flash) : null)));
      }

      if (data && data.ok !== false && !((data.vault && data.vault.files) || 0)) {
        const step = function (n, k, d) {
          return h('li', { key: k, className: 'pw-wstep' },
            h('b', null, t('welcomeS' + n)),
            h('span', null, t('welcomeD' + n)));
        };
        return h('div', { className: 'pw-root', 'data-scene': scene, 'data-mat': mat },
          h('style', { 'data-pulsewright': 'styles' }, CSS),
          header,
          h('div', { className: 'pw-pad' },
            h('section', { className: 'pw-card pw-welcome' },
              h('h3', { className: 'pw-welcome-t' }, t('welcomeT')),
              h('ol', { className: 'pw-steps' }, step(1, 's1'), step(2, 's2'), step(3, 's3')),
              h('div', { className: 'pw-row-btns' },
                h('button', {
                  className: 'pw-btn pw-btn-primary' + (busy ? ' is-busy' : ''),
                  onClick: function () { load(undefined, true); },
                  disabled: busy,
                }, busy ? t('scanning') : t('refresh')),
                h('button', {
                  className: 'pw-btn',
                  onClick: function () { onDemo(true); },
                  title: t('demoHint'),
                }, t('demoOn')),
                h('button', {
                  className: 'pw-btn',
                  onClick: onNewNote,
                  title: t('newNoteHint'),
                  disabled: busy,
                }, t('newNote'))),
              h('p', { className: 'pw-para' }, t('welcomeHint'))),
            h('section', { className: 'pw-card' },
              h('h3', { className: 'pw-welcome-t' }, t('welcomeFixT')),
              h('p', { className: 'pw-para' }, t('welcomeFix')))));
      }
      const summary = (data && data.summary) || { words: 0, notes: 0, active: 0, days: 0, best: 0, score: 0 };
      const compare = (data && data.compare) || { now: {}, prev: {}, deltaWords: 0, label: '' };
      const streak = (data && data.streak) || { current: 0, best: 0 };
      const ranges = (data && data.ranges) || [];
      const notice = data && data.notice;

      const tabBar = h('div', { className: 'pw-tabs' }, MENU_GROUPS.map(function (g) {
        return h('div', { key: g.id, className: 'pw-tab-group' },
          h('span', { className: 'pw-tab-groupname', title: t(grpHintKey(g.id)) }, t(grpKey(g.id))),
          g.ids.map(function (id) {
            return h('button', {
              key: id,
              className: 'pw-tab' + (tab === id ? ' is-on' : ''),
              onClick: function () { setTab(id); },
            }, tabLabel(id));
          }));
      }));

      const hintLine = t('hint.' + tab);
      const pageHint = hintLine && hintLine !== ('hint.' + tab)
        ? h('div', { className: 'pw-pagehint' }, hintLine)
        : null;

      const rangeBar = h('div', { className: 'pw-ranges' },
        ranges.map(function (r) {
          return h('button', {
            key: r.id,
            className: 'pw-pill' + ((data && data.range) === r.id ? ' is-on' : ''),
            onClick: function () { pick(r.id); },
          }, t('range.' + r.id));
        }),
        (data && data.rangeAuto)
          ? h('span', { className: 'pw-auto', title: t('autoOn') }, t('auto'))
          : h('button', {
              className: 'pw-auto is-link',
              title: t('autoOn'),
              onClick: function () { setRange(null); load(null, false); },
            }, t('backToAuto')));

      const noticeBar = notice
        ? h('div', { className: 'pw-notice' },
            h('span', null, notice.kind === 'empty-vault' ? t('emptyVault') : (notice.text || '')),
            notice.nearest
              ? h('button', {
                  className: 'pw-btn pw-btn-tiny',
                  onClick: function () { pick('all'); },
                }, t('range.all'))
              : null)
        : null;

      const foot = h('div', { className: 'pw-foot' },
        h('span', { className: 'pw-foot-l' }, t('localOnly')),
        h('span', { className: 'pw-kbd' }, t('kbdHint')),
        flash ? h('span', { className: 'pw-flash' }, flash) : null,
        h('button', {
          className: 'pw-btn pw-btn-tiny',
          onClick: function () { setShowVault(!showVault); },
        }, t('settings')));

      const vaultBox = showVault
        ? h('div', { className: 'pw-vault' },
            h('div', { className: 'pw-card-hint' }, t('settingsHint')),
            h('div', { className: 'pw-vault-row' },
              h('input', {
                className: 'pw-input',
                value: vaultDraft,
                placeholder: 'D:\\path\\to\\vault',
                onChange: function (e) { setVaultDraft(e.target.value); },
                onKeyDown: function (e) { if (e.key === 'Enter') saveVault(); },
              }),
              h('button', { className: 'pw-btn pw-btn-primary', onClick: saveVault }, t('save'))))
        : null;

      function settingsBase() {
        return settingsDraft || (state.data && state.data.settings) || {};
      }

      function patchSetting(key, value, isWeight) {
        setSettingsDraft(function (cur) {
          const base = Object.assign({}, cur || (state.data && state.data.settings) || {});
          if (isWeight) {
            const w = Object.assign({}, base.weights || {});
            w[key] = value;
            base.weights = w;
          } else {
            base[key] = value;
          }
          return base;
        });
      }

      function saveSettingsDraft() {
        const payload = settingsBase();
        setBusy(true);
        setSettingsFlash('');
        fetch(API + '/settings', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ settings: payload }),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setBusy(false);
            if (j && j.ok) {
              setState({ status: 'ready', data: j, error: '' });
              setSettingsDraft(null);
              setSettingsFlash(t('setSaved'));
            } else {
              setSettingsFlash(t('setFailed'));
            }
            setTimeout(function () { if (alive.current) setSettingsFlash(''); }, 2200);
          })
          .catch(function () { if (alive.current) { setBusy(false); setSettingsFlash(t('setFailed')); } });
      }

      const P = {
        d: data || {},
        summary: summary,
        compare: compare,
        streak: streak,
        memos: memos || [],
        memoCap: memoCap,
        draft: memoDraft,
        flash: flash,
        done: done,
        onDraft: function (v) { setMemoDraft(v); },
        onAdd: function () {
          const txt = String(memoDraft || '').trim();
          if (!txt) return;
          postMemo('add', '', txt);
          setMemoDraft('');
          done();
        },
        onDel: function (id) { postMemo('delete', id, ''); },
        onCopyJson: function () {
          copyPath(JSON.stringify({
            range: data && data.range,
            summary: summary,
            compare: { now: compare.now, prev: compare.prev, deltaWords: compare.deltaWords },
            streak: streak,
            scan: (data && data.scan) || {},
            vault: { files: (data && data.vault && data.vault.files) || 0 },
          }, null, 2), done);
          setFlash(t('copiedJson'));
          setTimeout(function () { if (alive.current) setFlash(''); }, 1600);
        },
      };

      P.onPickDay = openDay;
      P.memoQuery = memoQuery;
      P.onMemoQuery = function (v) { setMemoQuery(String(v || '')); };
      P.memoEdit = memoEdit;
      P.onMemoEdit = function (id, text) { setMemoEdit({ id: id, text: String(text || '') }); };
      P.onMemoEditText = function (v) { setMemoEdit(function (cur) { return cur ? { id: cur.id, text: String(v || '') } : cur; }); };
      P.onMemoCommit = function () {
        const cur = memoEdit;
        if (!cur) return;
        postMemo('update', cur.id, String(cur.text || ''));
        setMemoEdit(null);
      };
      P.onMemoCancel = function () { setMemoEdit(null); };
      P.yearPick = yearPick;
      P.heatMetric = heatMetric;
      P.onHeatMetric = function (id) { setHeatMetric(String(id || 'score')); };
      P.onYearPick = function (y) { setYearPick(String(y || '')); };
      P.moonOff = moonOff;
      P.moonData = moonData;
      P.onMoon = function (off) { loadMoon(off); };
      P.weekOff = weekOff;
      P.weekData = weekData;
      P.onWeek = function (off) { loadWeek(off); };
      P.onWeekCopy = function () {
        const md = (weekData && weekData.markdown) || '';
        if (!md) return;
        try {
          navigator.clipboard.writeText(md).then(function () {
            if (alive.current) setFlash(t('weekCopyDone'));
          }, function () { saveText('Pulsewright-week.md', md); });
        } catch (err) {
          saveText('Pulsewright-week.md', md);
        }
        setTimeout(function () { if (alive.current) setFlash(''); }, 2000);
      };
      P.onMapCopy = function () {
        fetch(API + '/export?kind=map', { headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            const md = (j && j.ok && j.text) || '';
            if (!md) { setFlash(t('failed')); return; }
            try {
              navigator.clipboard.writeText(md).then(function () {
                if (alive.current) setFlash(t('mapCopyDone'));
              }, function () { saveText('Pulsewright-map.md', md); });
            } catch (err) {
              saveText('Pulsewright-map.md', md);
            }
            setTimeout(function () { if (alive.current) setFlash(''); }, 2200);
          })
          .catch(function () { if (alive.current) setFlash(t('failed')); });
      };
      P.onWrite = function (kind) {
        const body = { kind: String(kind || '') };
        if (kind === 'week') body.offset = Number(weekOff) || 0;
        fetch(API + '/write', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            if (j && j.ok && j.path) setFlash(t('writeDone', { path: j.path }));
            else setFlash(t('failed'));
            setTimeout(function () { if (alive.current) setFlash(''); }, 3200);
          })
          .catch(function () { if (alive.current) setFlash(t('failed')); });
      };
      P.onWeekCard = function () {
        const wk = weekData;
        if (!wk || !wk.days || !wk.days.length) return;
        saveText('Pulsewright-周报-' + String(wk.start || '').replace(/-/g, '') + '.svg', weekCardSvg(wk));
      };
      P.onSnooze = function (path) {
        const body = path ? { path: String(path) } : { reset: true };
        fetch(API + '/snooze', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
          .then(function (r) { return r.json(); })
          .then(function () { if (alive.current) load(range, false); })
          .catch(function () { if (alive.current) setFlash(t('failed')); });
      };
      P.onExport = onExport;
      P.onShare = onShare;
      function onDemo(on) {
        setBusy(true);
        fetch(API + '/demo', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ on: Boolean(on) }),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setBusy(false);
            setFlash(j && j.ok ? t('saved') : t('failed'));
            setRange(null);
            load(null, true);
            setTimeout(function () { if (alive.current) setFlash(''); }, 2200);
          })
          .catch(function () { if (alive.current) setBusy(false); });
      }

      function onNewNote() {
        setBusy(true);
        fetch(API + '/newnote', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: '{}',
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!alive.current) return;
            setBusy(false);
            setFlash(j && j.ok ? t('newNoteDone') + ' · ' + (j.name || '') : t('failed'));
            load(undefined, true);
            setTimeout(function () { if (alive.current) setFlash(''); }, 2600);
          })
          .catch(function () { if (alive.current) setBusy(false); });
      }

      P.onRebuild = function () {
        setBusy(true);
        fetch(API + '/rescan', { method: 'POST', headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function () { load(undefined, true); })
          .catch(function () { if (alive.current) setBusy(false); });
      };
      P.onDemo = onDemo;
      P.onNewNote = onNewNote;
      P.mapQuery = mapQuery;
      P.mapHits = mapHits;
      P.onMapQuery = function (v) { setMapQuery(String(v || '')); };
      P.onMapSearch = function (q) { setMapQuery(String(q || '')); searchMap(q); };
      P.mapTag = mapTag;
      P.mapTagNotes = mapTagNotes;
      P.onMapTag = function (tg) {
        const v = String(tg || '');
        setMapTag(v);
        if (!v) { setMapTagNotes([]); return; }
        fetch(API + '/tag?tag=' + encodeURIComponent(v) + '&limit=40', { headers: { accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (j) { if (alive.current && j && j.ok) setMapTagNotes(j.notes || []); })
          .catch(function () { if (alive.current) setMapTagNotes([]); });
      };
      P.laneText = laneText;
      P.onLaneText = function (v) { setLaneText(String(v || '')); };
      P.onLaneSave = saveLanes;
      P.laneFlash = laneFlash;
      P.laneSnoozed = laneSnoozed;
      P.laneEdit = laneEdit;
      P.onLaneEdit = function () { setLaneEdit(true); };
      P.onLaneEditOff = function () {
        setLaneText(String((state.data && state.data.lanesText) || ''));
        setLaneFlash('');
        setLaneEdit(false);
      };
      P.onLaneSnooze = function (a) {
        if (!a || !a.name) return;
        setLaneSnoozed(true);
        setLaneFlash(t('laneSnoozed'));
        const text = '推迟：' + String(a.name) + ' —— 还欠一次，' + dayKeyOf(new Date()) + ' 记下';
        fetch(API + '/memos', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action: 'add', text: text }),
        })
          .then(function (r) { return r.json(); })
          .then(function (j) { if (alive.current && j && j.ok) { setMemos(j.memos || []); if (j.cap) setMemoCap(Number(j.cap) || 0); } })
          .catch(function () {});
        setTimeout(function () { if (alive.current) setLaneFlash(''); }, 2400);
      };
      P.busy = busy;
      P.settings = settingsBase();
      P.settingsFlash = settingsFlash;
      P.onSetting = function (key, value) { patchSetting(key, value, false); };
      P.onWeight = function (key, value) { patchSetting(key, value, true); };
      P.onSettingsSave = saveSettingsDraft;
      P.aiCfg = aiCfg;
      P.aiDraft = aiDraft;
      P.aiFlash = aiFlash;
      P.aiBusy = aiBusy;
      P.aiReview = aiReview;
      P.aiQuestions = aiQuestions;
      P.aiPeriod = aiPeriod;
      P.aiTone = aiTone;
      P.aiWithTitles = aiWithTitles;
      P.onAiDraft = function (k, v) {
        setAiDraft(function (cur) {
          const base = cur || { baseUrl: '', model: '', apiKey: '', preset: '' };
          const next = { baseUrl: base.baseUrl, model: base.model, apiKey: base.apiKey || '', preset: base.preset || '' };
          next[k] = v;
          return next;
        });
      };
      P.onAiPreset = function (id) {
        const pr = ((aiCfg && aiCfg.presets) || []).find(function (x) { return x.id === id; });
        if (!pr) {
          setAiDraft(function (cur) { const base = cur || { baseUrl: '', model: '', apiKey: '' }; return { baseUrl: base.baseUrl, model: base.model, apiKey: base.apiKey || '', preset: id }; });
          return;
        }
        setAiDraft(function (cur) { const base = cur || { baseUrl: '', model: '', apiKey: '' }; return { baseUrl: pr.baseUrl, model: pr.model, apiKey: base.apiKey || '', preset: id }; });
      };
      P.onAiSaveCfg = aiSaveConfig;
      P.onAiClearKey = aiClearKey;
      P.onAiTest = aiTest;
      P.onAiReview = aiReviewRun;
      P.onAiSaveNote = aiSaveNote;
      P.onAiAsk = aiAsk;
      P.onAiPeriod = function (v) { setAiPeriod(v); };
      P.onAiTone = function (v) { setAiTone(v); };
      P.onAiWithTitles = function (v) { setAiWithTitles(!!v); };

      const render = VIEWS[tab] || viewToday;
      const dayBox = dayKey
        ? h('div', { className: 'pw-day' },
            h('div', { className: 'pw-day-head' },
              h('span', { className: 'pw-day-t' }, t('dayTitle') + ' · ' + dayKey),
              h('button', { className: 'pw-btn pw-btn-tiny', onClick: function () { setDayKey(''); setDayData(null); } }, t('dayClose'))),
            dayData
              ? h('div', null,
                  (function () {
                    const e = dayData.entry || {};
                    const w = (data && data.settings && data.settings.weights) || {};
                    const cap = (data && data.settings && data.settings.scoreCap) || 120;
                    const parts = [
                      { key: 'dw', label: t('words'), value: (e.words || 0) / (w.wordsPerPoint || 200) },
                      { key: 'dn', label: t('formulaNotes'), value: (e.notes || 0) * (w.note || 0) },
                      { key: 'dl', label: t('formulaLinks'), value: (e.links || 0) * (w.link || 0) },
                      { key: 'dr', label: t('formulaRev'), value: (e.revisions || 0) * (w.revision || 0) },
                    ].map(function (p) {
                      return { key: p.key, label: p.label, value: p.value, text: p.value.toFixed(1) };
                    });
                    return h('div', null,
                      h('div', { className: 'pw-day-top' },
                        h('span', { className: 'pw-day-score' }, fmtInt(e.score || 0)),
                        h('span', { className: 'pw-score-cap' }, t('of', { n: cap })),
                        e.timeQuality
                          ? h('span', { className: 'pw-day-badge' }, t(e.timeQuality === 'measured' ? 'focusMeasured' : 'focusEstimated'))
                          : null),
                      h('div', { className: 'pw-day-decomp' },
                        h('div', { className: 'pw-card-hint' }, t('dayDecompT')),
                        BarRows(parts),
                        h('div', { className: 'pw-meta' }, t('dayDecompHint'))));
                  })(),
                  h('div', { className: 'pw-stats' },
                    h(Stat, { label: t('words'), value: fmtInt((dayData.entry && dayData.entry.words) || 0) }),
                    h(Stat, { label: t('formulaNotes'), value: fmtInt((dayData.entry && dayData.entry.notes) || 0) }),
                    h(Stat, { label: t('formulaLinks'), value: fmtInt((dayData.entry && dayData.entry.links) || 0) }),
                    h(Stat, { label: t('formulaRev'), value: fmtInt((dayData.entry && dayData.entry.revisions) || 0) }),
                    (dayData.entry && dayData.entry.focusSec)
                      ? h(Stat, { label: t('focus'), value: fmtDur(dayData.entry.focusSec) })
                      : null),
                  Rows(
                    (dayData.created || []).map(function (n) {
                      return { key: 'c' + n.path, title: n.title, path: n.path, tag: t('dayCreated'), value: fmtInt(n.words || 0) };
                    }),
                    { empty: t('noData'), done: done }
                  ),
                  Rows(
                    (dayData.edited || []).map(function (n) {
                      return { key: 'e' + n.path, title: n.title, path: n.path, tag: t('dayEdited'), value: fmtInt(n.words || 0) };
                    }),
                    { empty: t('noData'), done: done }
                  ))
              : h('div', { className: 'pw-card-hint' }, t('dayTitle')))
        : null;
      const body = h('div', { className: 'pw-pad pw-page-in', key: 'page-' + tab }, render(P), dayBox);

      return h('div', { className: 'pw-root', 'data-tab': tab, 'data-scene': scene, 'data-mat': mat },
        h('style', { 'data-pulsewright': 'styles' }, CSS),
        header,
        tabBar,
        pageHint,
        h('div', { className: 'pw-bar' }, rangeBar),
        noticeBar ? h('div', { className: 'pw-pad' }, noticeBar) : null,
        body,
        vaultBox,
        foot);
    }

    function Icon() {
      return h(Mark, { size: 18 });
    }

    // 侧栏底部的常驻徽标：对齐 Obsidian 的 addStatusBarItem（那一端写「脉冲 N」）。
    // 只有分数，没有详情——点一下跳面板，详情都在面板里。
    let FOOT_OPEN = null;
    // 面板里任何一次成功刷新都推一下徽标，省得等满 15 分钟
    const FOOT_PULLS = [];

    function notifyFoot() {
      for (let i = 0; i < FOOT_PULLS.length; i += 1) {
        try { FOOT_PULLS[i](); } catch (err) { /* 单个订阅者出错不影响别人 */ }
      }
    }

    // 徽标样式单独一份：不能依赖面板里的 <style>（面板关掉就没了）。
    const FOOT_CSS = [
      '.pw-foot-badge{appearance:none;display:inline-flex;align-items:center;gap:5px;margin:0;padding:2px 6px;border:0;border-radius:5px;background:transparent;box-shadow:none;color:var(--dsw-alias-label-secondary,#6a7280);font-family:inherit;font-size:11.5px;font-weight:400;line-height:16px;letter-spacing:0;cursor:pointer;white-space:nowrap;text-align:left;transition:background .16s ease,color .16s ease;}',
      '.pw-foot-badge:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(18,20,26,.06));color:var(--dsw-alias-label-primary,#15171c);}',
      '.pw-foot-badge.is-on{color:var(--dsw-alias-state-business-primary,#17695c);}',
      '.pw-foot-badge.is-off{opacity:.5;}',
      // 圆点用 currentColor 继承文字色，不依赖主题 token（不同 profile 的 token 会被覆盖）。
      '.pw-foot-dot{width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.55;flex:none;transition:opacity .16s ease;}',
      '.pw-foot-badge.is-on .pw-foot-dot{opacity:1;}',
      '.pw-foot-badge:hover .pw-foot-dot{opacity:1;}',
    ].join('\n');

    function footStyleTag() {
      if (typeof document === 'undefined' || !document.head) return;
      // 热重载时页面不刷新，旧 style 还在；必须覆盖内容而不是直接 return，否则改了样式看不到。
      let el = document.querySelector('style[data-pulsewright="foot"]');
      if (!el) {
        el = document.createElement('style');
        el.setAttribute('data-pulsewright', 'foot');
        document.head.appendChild(el);
      }
      if (el.textContent !== FOOT_CSS) el.textContent = FOOT_CSS;
    }

    function FootBadge() {
      const [score, setScore] = React.useState(null);
      const [hasVault, setHasVault] = React.useState(true);
      React.useEffect(function () { footStyleTag(); }, []);

      React.useEffect(function () {
        let alive = true;
        function pull() {
          const key = dayKeyOf(new Date());
          fetch(API + '/day?key=' + encodeURIComponent(key), { headers: { accept: 'application/json' } })
            .then(function (r) { return r.json(); })
            .then(function (j) {
              if (!alive) return;
              if (j && j.ok && j.entry) {
                setScore(Number(j.entry.score) || 0);
                setHasVault(true);
              } else {
                setScore(null);
                setHasVault(false);
              }
            })
            .catch(function () {
              if (!alive) return;
              setScore(null);
              setHasVault(false);
            });
        }
        pull();
        FOOT_PULLS.push(pull);
        // 15 分钟一次，和 Obsidian 端的 registerInterval 同频。
        // 用 window.setInterval 而不是裸 setInterval：测试环境没有它，就不会挂住进程。
        const timer = (typeof window !== 'undefined' && typeof window.setInterval === 'function')
          ? window.setInterval(pull, 15 * 60 * 1000)
          : null;
        const win = typeof window !== 'undefined' ? window : null;
        if (win && typeof win.addEventListener === 'function') win.addEventListener('focus', pull);
        return function () {
          alive = false;
          const at = FOOT_PULLS.indexOf(pull);
          if (at >= 0) FOOT_PULLS.splice(at, 1);
          if (win && typeof win.removeEventListener === 'function') win.removeEventListener('focus', pull);
          if (timer !== null && typeof window.clearInterval === 'function') window.clearInterval(timer);
        };
      }, []);

      const label = score === null ? t('footNone') : t('footPulse', { n: fmtInt(score) });
      return h('button', {
        type: 'button',
        className: 'pw-foot-badge' + (hasVault ? '' : ' is-off') + (score > 0 ? ' is-on' : ''),
        title: t('footTip'),
        onClick: function () {
          if (typeof FOOT_OPEN === 'function') FOOT_OPEN();
        },
      }, h('span', { className: 'pw-foot-dot' }), label);
    }

    const CSS = [
      '.pw-root{--pw-fg:#15171c;--pw-dim:#6a7280;--pw-line:rgba(18,20,26,.10);--pw-surf:rgba(18,20,26,.035);--pw-surf2:rgba(18,20,26,.06);',
      '--pw-p1:#17695c;--pw-p2:#2a5d8f;--pw-p3:#6a4f9c;--pw-p4:#8a5524;',
      '--pw-acc:var(--pw-p1);--pw-acc-soft:color-mix(in srgb,var(--pw-acc) 12%,transparent);',
      '--pw-h1:color-mix(in srgb,var(--pw-acc) 16%,transparent);--pw-h2:color-mix(in srgb,var(--pw-acc) 34%,transparent);--pw-h3:color-mix(in srgb,var(--pw-acc) 56%,transparent);--pw-h4:color-mix(in srgb,var(--pw-acc) 82%,transparent);',
      'height:100%;overflow:auto;padding:20px 22px 30px;color:var(--pw-fg);font-size:13px;line-height:1.5;',
      'font-family:ui-sans-serif,-apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;}',
      '@media (prefers-color-scheme:dark){.pw-root{--pw-fg:#e9ebef;--pw-dim:#98a1b0;--pw-line:rgba(233,235,239,.13);--pw-surf:rgba(233,235,239,.045);--pw-surf2:rgba(233,235,239,.08);',
      '--pw-p1:#6fd3bd;--pw-p2:#7fb6ea;--pw-p3:#b39ce8;--pw-p4:#e0a878;}}',
      '.pw-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;}',
      '.pw-brand{display:flex;align-items:center;gap:10px;min-width:0;}',
      '.pw-mark{color:var(--pw-acc);flex:0 0 auto;}',
      '@keyframes pw-mark-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}',
      '.pw-mark path[pathLength]{stroke-dasharray:1;animation:pw-mark-draw .8s cubic-bezier(.4,0,.2,1) both;}',
      '.pw-mark path[pathLength]:nth-of-type(1){animation-delay:40ms;}',
      '.pw-mark path[pathLength]:nth-of-type(2){animation-delay:220ms;}',
      '.pw-title{font-size:15px;font-weight:650;letter-spacing:.01em;}',
      '.pw-sub{color:var(--pw-dim);font-size:11.5px;margin-top:2px;max-width:52ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.pw-head-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}',
      '.pw-meta{color:var(--pw-dim);font-size:11.5px;font-variant-numeric:tabular-nums;}',
      '.pw-btn{appearance:none;border:1px solid var(--pw-line);background:transparent;color:var(--pw-fg);border-radius:7px;padding:5px 11px;font-size:12px;cursor:pointer;line-height:1.4;transition:background .16s ease,border-color .16s ease;}',
      '.pw-btn:hover{background:var(--pw-surf2);}',
      '.pw-btn:disabled{opacity:.5;cursor:default;}',
      '.pw-btn-tiny{padding:3px 8px;font-size:11.5px;border-radius:6px;margin-left:8px;}',
      '.pw-btn-primary{background:var(--pw-acc-soft);border-color:transparent;color:var(--pw-acc);font-weight:600;}',
      '.pw-bar{margin-top:14px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;}',
      '.pw-ranges{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}',
      '.pw-pill{appearance:none;border:1px solid transparent;background:transparent;color:var(--pw-dim);border-radius:999px;padding:4px 11px;font-size:12px;cursor:pointer;transition:color .16s ease,background .16s ease;}',
      '.pw-pill:hover{color:var(--pw-fg);background:var(--pw-surf);}',
      '.pw-pill.is-on{color:var(--pw-acc);background:var(--pw-acc-soft);font-weight:600;}',
      '.pw-auto{font-size:11px;color:var(--pw-dim);border:1px dashed var(--pw-line);border-radius:999px;padding:2px 8px;}',
      '.pw-auto.is-link{cursor:pointer;background:transparent;appearance:none;border-style:dashed;}',
      '.pw-notice{margin-top:12px;border:1px solid var(--pw-line);background:var(--pw-surf);border-radius:9px;padding:9px 12px;font-size:12px;color:var(--pw-dim);display:flex;align-items:center;justify-content:space-between;gap:10px;}',
      '.pw-hero{margin-top:16px;display:grid;grid-template-columns:minmax(240px,1fr) minmax(240px,1fr);gap:14px;}',
      '@media (max-width:720px){.pw-hero{grid-template-columns:1fr;}}',
      '.pw-scorebox{border:1px solid var(--pw-line);border-radius:12px;padding:16px 18px 14px;}',
      '.pw-score-line{display:flex;align-items:baseline;gap:8px;}',
      '.pw-score{font-size:44px;font-weight:600;letter-spacing:-.025em;font-variant-numeric:tabular-nums;line-height:1;}',
      '.pw-score-cap{color:var(--pw-dim);font-size:12px;}',
      '.pw-grade{color:var(--pw-acc);font-size:12px;margin-top:6px;letter-spacing:.02em;}',
      // auto-fit 而不是固定 4 列：今天页 5 个指标，数据页 4 个，固定列数总有一边难看
      '.pw-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:10px;margin-top:16px;padding-top:14px;border-top:1px solid var(--pw-line);}',
      '.pw-stat-v{font-size:16px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-.01em;}',
      '.pw-stat-k{color:var(--pw-dim);font-size:11px;margin-top:1px;}',
      '.pw-pair{border:1px solid var(--pw-line);border-radius:12px;padding:16px 18px 14px;}',
      '.pw-pair-head{display:flex;align-items:baseline;justify-content:space-between;}',
      '.pw-pair-k{font-size:12px;color:var(--pw-dim);}',
      '.pw-pair-d{font-size:12px;font-variant-numeric:tabular-nums;}',
      '.pw-pair-d.is-up{color:var(--pw-acc);}',
      '.pw-pair-d.is-down{color:#c2564a;}',
      '.pw-pair-bars{margin-top:14px;display:flex;flex-direction:column;gap:9px;}',
      '.pw-pair-row{display:grid;grid-template-columns:56px 1fr 54px;align-items:center;gap:9px;}',
      '.pw-pair-l{color:var(--pw-dim);font-size:11.5px;}',
      '.pw-pair-track{height:8px;background:var(--pw-surf2);border-radius:999px;overflow:hidden;}',
      '.pw-pair-fill{display:block;height:100%;background:var(--pw-dim);opacity:.35;border-radius:999px;}',
      '.pw-pair-fill.is-cur{background:var(--pw-acc);opacity:1;}',
      '.pw-pair-v{text-align:right;font-size:12px;font-variant-numeric:tabular-nums;}',
      '.pw-pair-foot{margin-top:10px;color:var(--pw-dim);font-size:11px;}',
      '.pw-card{margin-top:14px;border:1px solid var(--pw-line);border-radius:12px;padding:15px 18px 16px;position:relative;}',
      // 卡片质感：毛玻璃透出一点底色，亚克力更厚更亮
      '.pw-root[data-mat="frosted"] .pw-card{background:linear-gradient(180deg,color-mix(in srgb, var(--pw-fg) 6%, transparent),color-mix(in srgb, var(--pw-fg) 3%, transparent));-webkit-backdrop-filter:blur(18px) saturate(150%);backdrop-filter:blur(18px) saturate(150%);box-shadow:0 8px 28px rgba(0,0,0,.14),inset 0 1px 0 rgba(255,255,255,.06);}',
      '.pw-root[data-mat="frosted"] .pw-card::before{content:"";position:absolute;left:0;right:0;top:0;height:1px;border-radius:inherit;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent);}',
      '.pw-root[data-mat="acrylic"] .pw-card{background:linear-gradient(180deg,color-mix(in srgb, var(--pw-fg) 11%, transparent),color-mix(in srgb, var(--pw-fg) 5.5%, transparent));-webkit-backdrop-filter:blur(26px) saturate(165%);backdrop-filter:blur(26px) saturate(165%);box-shadow:0 12px 36px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.10),inset 0 -1px 0 rgba(0,0,0,.14);}',
      '.pw-root[data-mat="acrylic"] .pw-card::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.07),transparent 36%),linear-gradient(158deg,rgba(255,255,255,.045),transparent 54%);}',
      '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.pw-root[data-mat] .pw-card{background:var(--pw-surf);box-shadow:none;}}',
      '.pw-card-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;}',
      '.pw-card-head h3{margin:0;font-size:12.5px;font-weight:600;letter-spacing:.02em;}',
      '.pw-card-hint{color:var(--pw-dim);font-size:11px;}',
      '.pw-heat{margin-top:12px;overflow:hidden;}',
      '.pw-heat-months{position:relative;height:13px;margin-bottom:3px;}',
      '.pw-heat-months span{position:absolute;top:0;font-size:9.5px;line-height:13px;color:var(--pw-dim);white-space:nowrap;}',
      '.pw-heat-grid{display:flex;gap:3px;margin-top:2px;}',
      '.pw-heat-col{display:flex;flex-direction:column;gap:3px;}',
      '.pw-heat-dot{width:10px;height:10px;border-radius:2.5px;display:block;}',
      '.pw-heat-0{background:var(--pw-surf2);}',
      '.pw-heat-1{background:var(--pw-h1);}',
      '.pw-heat-2{background:var(--pw-h2);}',
      '.pw-heat-3{background:var(--pw-h3);}',
      '.pw-heat-4{background:var(--pw-h4);}',
      '.pw-heat-foot{margin-top:8px;color:var(--pw-dim);font-size:10.5px;}',
      '.pw-trend{margin-top:14px;}',
      '.pw-trend-bars{display:flex;align-items:flex-end;gap:2px;height:88px;}',
      '.pw-trend-bar{flex:1 1 0;background:var(--pw-acc);opacity:.5;border-radius:2px 2px 0 0;min-height:1px;transition:opacity .16s ease;}',
      '.pw-trend-bar:hover{opacity:.9;}',
      '.pw-trend-axis{display:flex;justify-content:space-between;margin-top:7px;color:var(--pw-dim);font-size:10.5px;}',
      '.pw-wd{display:flex;align-items:flex-end;gap:8px;height:150px;padding-top:6px;}',
      '.pw-wd-col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;gap:5px;}',
      '.pw-wd-bar{display:block;width:100%;max-width:34px;border-radius:4px 4px 2px 2px;background:var(--pw-acc);opacity:.45;transition:opacity .15s;}',
      '.pw-wd-col.is-peak .pw-wd-bar{opacity:1;}',
      '.pw-wd-k{font-size:10.5px;color:var(--pw-dim);}',
      '.pw-wd-col.is-peak .pw-wd-k{color:var(--pw-acc);}',
      '.pw-wd-foot{margin-top:8px;color:var(--pw-dim);font-size:11px;font-variant-numeric:tabular-nums;}',
      '.pw-two{display:grid;grid-template-columns:1fr 1fr;gap:14px;}',
      '@media (max-width:860px){.pw-two{grid-template-columns:1fr;}}',
      '.pw-dirs{margin-top:12px;display:flex;flex-direction:column;gap:7px;}',
      '.pw-dir{display:grid;grid-template-columns:minmax(60px,34%) 1fr 44px;align-items:center;gap:9px;}',
      '.pw-dir-n{font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.pw-dir-track{height:6px;background:var(--pw-surf2);border-radius:999px;overflow:hidden;}',
      '.pw-dir-fill{display:block;height:100%;background:var(--pw-acc);opacity:.55;border-radius:999px;}',
      '.pw-dir-v{text-align:right;font-size:11.5px;color:var(--pw-dim);font-variant-numeric:tabular-nums;}',
      '.pw-list{margin:12px 0 0;padding:0;list-style:none;}',
      '.pw-row{display:grid;grid-template-columns:24px 1fr auto auto;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--pw-line);cursor:pointer;}',
      '.pw-row:first-child{border-top:0;}',
      '.pw-row:hover .pw-row-t{color:var(--pw-acc);}',
      '.pw-row-i{color:var(--pw-dim);font-size:10.5px;font-variant-numeric:tabular-nums;}',
      '.pw-row-t{font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:color .16s ease;}',
      '.pw-row-tag{color:var(--pw-dim);font-size:10.5px;max-width:14ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.pw-row-v{font-size:12px;font-variant-numeric:tabular-nums;color:var(--pw-dim);}',
      '.pw-note{color:var(--pw-dim);font-size:12px;}',
      '.pw-pad{padding:24px 0;}',
      '.pw-foot{margin-top:16px;padding-top:12px;border-top:1px solid var(--pw-line);display:flex;align-items:center;justify-content:space-between;gap:10px;color:var(--pw-dim);font-size:11px;}',
      '.pw-foot-l{opacity:.85;}',
      '.pw-kbd{opacity:.6;font-variant-numeric:tabular-nums;}',
      '.pw-memo-cap{color:#d08770;margin:0 0 8px;}',
      '.pw-flash{color:var(--pw-acc);font-size:11px;margin-left:10px;}',
      '.pw-vault{margin-top:14px;border:1px dashed var(--pw-line);border-radius:10px;padding:12px 14px;}',
      '.pw-vault-row{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;}',
      '.pw-input{flex:1 1 240px;min-width:0;background:transparent;border:1px solid var(--pw-line);border-radius:7px;padding:6px 10px;font-size:12px;color:var(--pw-fg);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}',
      '.pw-input:focus{outline:none;border-color:var(--pw-acc);}',
      '.pw-emptybox{margin-top:28px;max-width:520px;border:1px solid var(--pw-line);border-radius:12px;padding:20px;}',
      '.pw-empty-t{font-size:13px;font-weight:600;}',
      '.pw-empty-s{color:var(--pw-dim);font-size:11.5px;margin:6px 0 12px;}',
/* ---- v1.2.0 multi-view ---- */
      '.pw-pagehint{padding:9px 14px 0;font-size:11.5px;color:var(--pw-dim);line-height:1.55;}',
      '.pw-demo-badge{font-size:11px;padding:2px 7px;border-radius:999px;background:var(--pw-acc-soft);color:var(--pw-acc);font-weight:600;}',
      '.pw-cloud-t.is-on{border-color:var(--pw-acc);color:var(--pw-acc);}',
      '.pw-grade-A .pw-bar-fill{background:var(--pw-acc);}',
      '.pw-grade-B .pw-bar-fill{background:var(--pw-acc);opacity:.62;}',
      '.pw-grade-C .pw-bar-fill{background:var(--pw-warn,#b8792a);}',
      '.pw-grade-D .pw-bar-fill{background:var(--pw-danger,#b4453c);}',
      '.pw-tabs{display:flex;flex-wrap:wrap;gap:2px 10px;padding:0 14px;border-bottom:1px solid var(--pw-line);}',
      '.pw-tab-group{display:flex;align-items:center;gap:1px;}',
      '.pw-tab-group+.pw-tab-group{padding-left:10px;border-left:1px solid var(--pw-line);}',
      '.pw-tab-groupname{color:var(--pw-dim);font-size:10.5px;letter-spacing:.06em;opacity:.7;padding:0 5px 0 0;white-space:nowrap;}',
      '.pw-tab{appearance:none;border:0;background:none;color:var(--pw-dim);font-family:inherit;font-size:12px;padding:7px 9px;border-radius:8px 8px 0 0;cursor:pointer;line-height:1.4;}',
      '.pw-tab:hover{background:var(--pw-surf);color:var(--pw-fg);}',
      '.pw-tab.is-on{color:var(--pw-acc);background:var(--pw-acc-soft);font-weight:600;}',
      '.pw-tip{position:fixed;left:0;top:0;z-index:9999;max-width:260px;padding:6px 9px;border-radius:7px;',
      'background:rgba(21,23,28,.94);color:#f2f4f7;font-size:11.5px;line-height:1.5;white-space:pre-wrap;',
      'pointer-events:none;opacity:0;transition:opacity .12s ease;box-shadow:0 6px 20px rgba(0,0,0,.28);}',
      '.pw-tip.is-on{opacity:1;}',
      '@keyframes pw-page-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
      '.pw-page-in{animation:pw-page-in .22s cubic-bezier(.4,0,.2,1) both;}',
      // 整页淡入之后，卡片和行再逐条错峰落下：120+26i 封顶 520 / 260+40i 封顶 900（同 Obsidian）
      '@keyframes pw-card-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
      '.pw-page-in>div>.pw-card{animation:pw-card-in .3s cubic-bezier(.4,0,.2,1) both;}',
      '.pw-page-in>div>.pw-card:nth-child(1){animation-delay:120ms;}',
      '.pw-page-in>div>.pw-card:nth-child(2){animation-delay:146ms;}',
      '.pw-page-in>div>.pw-card:nth-child(3){animation-delay:172ms;}',
      '.pw-page-in>div>.pw-card:nth-child(4){animation-delay:198ms;}',
      '.pw-page-in>div>.pw-card:nth-child(5){animation-delay:224ms;}',
      '.pw-page-in>div>.pw-card:nth-child(6){animation-delay:250ms;}',
      '.pw-page-in>div>.pw-card:nth-child(7){animation-delay:276ms;}',
      '.pw-page-in>div>.pw-card:nth-child(8){animation-delay:302ms;}',
      '.pw-page-in>div>.pw-card:nth-child(9){animation-delay:328ms;}',
      '.pw-page-in>div>.pw-card:nth-child(n+10){animation-delay:354ms;}',
      '.pw-page-in .pw-list>.pw-row{animation:pw-card-in .26s cubic-bezier(.4,0,.2,1) both;}',
      '.pw-page-in .pw-list>.pw-row:nth-child(1){animation-delay:260ms;}',
      '.pw-page-in .pw-list>.pw-row:nth-child(2){animation-delay:300ms;}',
      '.pw-page-in .pw-list>.pw-row:nth-child(3){animation-delay:340ms;}',
      '.pw-page-in .pw-list>.pw-row:nth-child(4){animation-delay:380ms;}',
      '.pw-page-in .pw-list>.pw-row:nth-child(5){animation-delay:420ms;}',
      '.pw-page-in .pw-list>.pw-row:nth-child(6){animation-delay:460ms;}',
      '.pw-page-in .pw-list>.pw-row:nth-child(7){animation-delay:500ms;}',
      '.pw-page-in .pw-list>.pw-row:nth-child(8){animation-delay:540ms;}',
      '.pw-page-in .pw-list>.pw-row:nth-child(n+9){animation-delay:580ms;}',
  '.pw-set-f.pw-set-bool{flex-direction:row;align-items:center;gap:7px;cursor:pointer;padding-top:2px;}',
  '.pw-set-f.pw-set-bool input{margin:0;accent-color:var(--pw-acc);flex:0 0 auto;}',
  '.pw-set-f.pw-set-bool span{color:var(--pw-fg);font-size:12px;}',
      '@media (prefers-reduced-motion:reduce){.pw-page-in,.pw-page-in>div>.pw-card,.pw-page-in .pw-list>.pw-row,.pw-mark path[pathLength]{animation:none;stroke-dasharray:none;}}',
      '.pw-root[data-tab="today"]{--pw-acc:var(--pw-p2);}',
      '.pw-root[data-tab="review"],.pw-root[data-tab="map"],.pw-root[data-tab="insight"]{--pw-acc:var(--pw-p3);}',
      '.pw-root[data-tab="memo"],.pw-root[data-tab="data"]{--pw-acc:var(--pw-p4);}',
      '.pw-root[data-scene="ink"]{--pw-p1:#c8a27a;--pw-p2:#9aa892;--pw-p3:#d8b48c;--pw-p4:#b08868;}',
      '.pw-root[data-scene="mono"]{--pw-p1:#cfd3da;--pw-p2:#a7acb5;--pw-p3:#e6e8ec;--pw-p4:#8e939b;}',
      '.pw-root[data-scene="star"]{--pw-p1:#a78bfa;--pw-p2:#5eead4;--pw-p3:#f472b6;--pw-p4:#fbbf24;}',
      '@media (prefers-color-scheme:dark){.pw-tip{background:rgba(233,235,239,.96);color:#15171c;box-shadow:0 6px 22px rgba(0,0,0,.45);}',
      '.pw-root[data-scene="ink"]{--pw-p1:#d8b48c;--pw-p2:#b8c4ad;--pw-p3:#e8c8a0;--pw-p4:#c8a080;}',
      '.pw-root[data-scene="mono"]{--pw-p1:#e6e8ec;--pw-p2:#c2c7d0;--pw-p3:#f2f4f8;--pw-p4:#a8adb6;}',
      '.pw-root[data-scene="star"]{--pw-p1:#b9a4ff;--pw-p2:#7df0dd;--pw-p3:#ff9ecf;--pw-p4:#ffd05e;}}',
      '.pw-tab:focus-visible{outline:2px solid var(--pw-acc);outline-offset:-2px;}',
      '.pw-none{color:var(--pw-dim);font-size:12px;padding:6px 0;line-height:1.6;}',
      '.pw-para{color:var(--pw-dim);font-size:12px;margin-top:8px;line-height:1.6;}',
      '.pw-band{margin-top:12px;}',
      '.pw-band-track{display:grid;grid-template-columns:repeat(84,1fr);gap:2px;}',
      '.pw-band-cell{display:block;height:14px;border-radius:2px;background:var(--pw-acc);}',
      '.pw-band-cell.is-zero{background:var(--pw-surf2);opacity:1;}',
      '.pw-band-cell.is-now{outline:1px solid var(--pw-acc);outline-offset:1px;}',
      '.pw-band-axis{display:grid;grid-template-columns:repeat(84,1fr);gap:2px;margin-top:4px;font-size:10.5px;color:var(--pw-dim);}',
      '.pw-band-axis>span{white-space:nowrap;}',
      '.pw-wk{display:flex;align-items:flex-end;gap:6px;height:64px;margin-top:12px;}',
      '.pw-wk-col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;}',
      '.pw-wk-bar{display:block;width:100%;max-width:34px;border-radius:3px 3px 0 0;background:var(--pw-acc);opacity:.55;}',
      '.pw-wk-bar.is-zero{height:2px;opacity:.18;}',
      '.pw-wk-col.is-today .pw-wk-bar{opacity:1;}',
      '.pw-wk-k{margin-top:5px;font-size:10.5px;color:var(--pw-dim);}',
      '.pw-wk-col.is-today .pw-wk-k{color:var(--pw-acc);font-weight:600;}',
      '.pw-bars{display:flex;flex-direction:column;gap:5px;}',
      '.pw-bar-row{display:grid;grid-template-columns:minmax(56px,116px) 1fr auto;align-items:center;gap:8px;font-size:12px;}',
      '.pw-bar-l{color:var(--pw-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.pw-bar-track{height:7px;background:var(--pw-surf2);border-radius:99px;overflow:hidden;}',
      '.pw-bar-fill{display:block;height:100%;background:var(--pw-acc);opacity:.55;border-radius:99px;}',
      '.pw-bar-fill.is-on{opacity:.9;}',
      '.pw-bar-v{color:var(--pw-fg);font-variant-numeric:tabular-nums;white-space:nowrap;}',
      '.pw-cols{display:flex;align-items:flex-end;gap:3px;height:96px;margin-top:8px;}',
      '.pw-col{flex:1 1 0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;height:100%;min-width:0;}',
      '.pw-col-bar{display:block;width:100%;background:var(--pw-acc);opacity:.5;border-radius:3px 3px 0 0;}',
      '.pw-col-bar.is-zero,.pw-bar-fill.is-zero{opacity:.14;}',
      '.pw-col-bar.is-on{opacity:.9;}',
      '.pw-col-k{font-size:9px;color:var(--pw-dim);white-space:nowrap;}',
      '.pw-hours{display:flex;align-items:flex-end;gap:2px;height:88px;padding-bottom:11px;box-sizing:content-box;}',
      '.pw-hour{flex:1 1 0;position:relative;height:100%;min-width:0;}',
      '.pw-hour-bar{position:absolute;left:0;right:0;bottom:0;background:var(--pw-acc);opacity:.55;border-radius:2px 2px 0 0;min-height:2px;}',
      '.pw-hour-k{position:absolute;left:0;right:0;top:100%;height:10px;text-align:center;font-size:9px;color:var(--pw-dim);}',
      '.pw-strata{display:block;width:100%;height:200px;overflow:visible;}',
      '.pw-stratum{stroke:none;}',
      '.pw-stratum-0{fill:var(--pw-acc);opacity:.82;}',
      '.pw-stratum-1{fill:var(--pw-acc);opacity:.58;}',
      '.pw-stratum-2{fill:var(--pw-acc);opacity:.36;}',
      '.pw-stratum-3{fill:var(--pw-acc);opacity:.18;}',
      '.pw-stratum-tick{font-size:9px;fill:var(--pw-dim);}',
      '.pw-stratum-hit{fill:transparent;cursor:default;}',
      '.pw-stratum-hit:hover{fill:var(--pw-acc-soft);}',
      '.pw-stratum-legend{display:flex;flex-wrap:wrap;gap:14px;margin:8px 0 4px;font-size:11.5px;color:var(--pw-dim);}',
      '.pw-stratum-legend span{display:inline-flex;align-items:center;gap:5px;}',
      '.pw-stratum-sw{width:9px;height:9px;border-radius:2px;display:inline-block;}',
      '.pw-formula{padding:10px 12px;border-radius:8px;background:var(--pw-surf2);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;line-height:1.9;overflow-x:auto;white-space:nowrap;}',
      '.pw-formula-cap{margin-top:4px;color:var(--pw-dim);font-size:11.5px;white-space:normal;}',
      '.pw-today-card{display:flex;flex-direction:column;gap:6px;}',
      '.pw-welcome-t{margin:0 0 10px;font-size:15px;}',
      '.pw-lane-editrow{margin-top:10px;}',
      '.pw-steps{margin:0 0 12px;padding-left:20px;display:flex;flex-direction:column;gap:8px;}',
      '.pw-wstep b{display:block;font-size:13px;font-weight:600;}',
      '.pw-wstep span{display:block;font-size:12.5px;color:var(--pw-dim);line-height:1.6;}',
      '.pw-today-why{font-size:11.5px;color:var(--pw-dim);letter-spacing:.02em;}',
      '.pw-today-title{font-size:19px;margin:0;line-height:1.35;}',
      '.pw-today-lead{margin:0;font-size:13px;line-height:1.6;opacity:.86;}',
      '.pw-today-meta{font-size:11.5px;color:var(--pw-dim);font-variant-numeric:tabular-nums;}',
      '.pw-today-undo{margin-top:2px;}',
      '.pw-recap{font-variant-numeric:tabular-nums;color:var(--pw-dim);}',
      '.pw-moon-single{max-width:400px;margin-top:12px;}',
      '.pw-moon-svg{display:block;}',
      '.pw-moon-dark{fill:var(--pw-surf2);stroke:var(--pw-line);stroke-width:1;}',
      '.pw-moon-lit{fill:var(--pw-acc);}',
      '.pw-moon{min-width:0;}',
      '.pw-moon-cap{font-size:11px;color:var(--pw-dim);margin-bottom:4px;}',
      '.pw-moon-week{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:3px;}',
      '.pw-moon-w{font-size:9px;color:var(--pw-dim);text-align:center;}',
      '.pw-moon-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;}',
      '.pw-moon-cell{position:relative;aspect-ratio:1/1;border-radius:8px;display:flex;align-items:center;justify-content:center;background:transparent;}',
      '.pw-moon-cell.is-out{opacity:0;}',
      '.pw-moon-cell.is-today{box-shadow:inset 0 0 0 1px var(--pw-acc);}',
      '.pw-moon-cell.has-score{background:var(--pw-surf);}',
      '.pw-moon-cell.has-score .pw-moon-day{color:var(--pw-fg);}',
      '.pw-moon-day{position:absolute;bottom:3px;right:5px;font-size:9.5px;line-height:1;color:var(--pw-dim);font-variant-numeric:tabular-nums;opacity:.9;}',
      '.pw-chips{display:flex;flex-wrap:wrap;gap:5px;}',
      '.pw-chip{display:inline-flex;align-items:center;gap:4px;font-size:11px;padding:2px 7px;border-radius:99px;background:var(--pw-surf2);color:var(--pw-fg);line-height:1.6;}',
      '.pw-chip b{color:var(--pw-acc);font-weight:600;font-variant-numeric:tabular-nums;}',
      '.pw-table{width:100%;border-collapse:collapse;font-size:12px;}',
      '.pw-table th{text-align:left;font-weight:400;color:var(--pw-dim);padding:4px 0;}',
      '.pw-table td{text-align:right;font-variant-numeric:tabular-nums;padding:4px 0;color:var(--pw-fg);}',
      '.pw-table tr+tr th,.pw-table tr+tr td{border-top:1px solid var(--pw-line);}',
      '.pw-memo-box{display:flex;flex-direction:column;gap:6px;}',
      '.pw-memo-input{width:100%;box-sizing:border-box;font-family:inherit;font-size:12px;line-height:1.6;color:var(--pw-fg);background:var(--pw-surf);border:1px solid var(--pw-line);border-radius:8px;padding:7px 9px;resize:vertical;}',
      '.pw-memo-input:focus{outline:none;border-color:var(--pw-acc);}',
      '.pw-memos{display:flex;flex-direction:column;gap:7px;}',
      '.pw-memo{border-left:2px solid var(--pw-acc-soft);padding-left:8px;}',
      '.pw-memo-t{font-size:12px;color:var(--pw-fg);white-space:pre-wrap;word-break:break-word;line-height:1.6;}',
      '.pw-memo-f{display:flex;align-items:center;gap:8px;margin-top:3px;}',
      '.pw-memo-at{font-size:10px;color:var(--pw-dim);}',
      '.pw-search{display:flex;align-items:center;gap:8px;margin-top:12px;}',
      '.pw-search .pw-input{flex:1 1 auto;min-width:0;}',
      '.pw-cloud{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 10px;margin-top:12px;}',
      '.pw-cloud-t{appearance:none;border:0;background:transparent;color:var(--pw-fg);cursor:pointer;line-height:1.4;padding:2px 4px;border-radius:5px;}',
      '.pw-cloud-t:hover{color:var(--pw-acc);background:var(--pw-acc-soft);}',
      '.pw-heat-dot.is-pick{cursor:pointer;}',
      '.pw-day{margin-top:14px;border:1px solid var(--pw-acc-soft);background:var(--pw-surf);border-radius:12px;padding:14px 18px 16px;}',
      '.pw-day-head{display:flex;align-items:center;justify-content:space-between;gap:10px;}',
      '.pw-day-t{font-size:12.5px;font-weight:600;letter-spacing:.02em;color:var(--pw-acc);}',
      '.pw-day-top{display:flex;align-items:baseline;gap:6px;margin:8px 0 10px;}',
      '.pw-day-score{font-size:28px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1;color:var(--pw-fg);}',
      '.pw-day-badge{font-size:10.5px;padding:1px 6px;border-radius:999px;background:var(--pw-acc-soft);color:var(--pw-acc);letter-spacing:.02em;}',
      '.pw-day-decomp{margin-bottom:4px;}',
      '.pw-memo.is-edit{border-color:var(--pw-acc-soft);}',
      '.pw-moon-cell.is-pick{cursor:pointer;transition:transform .12s,box-shadow .12s}',
      '.pw-moon-cell.is-pick:hover{transform:scale(1.12);box-shadow:0 0 0 1px var(--pw-acc);z-index:2}',
      '.pw-gridwrap{display:flex;flex-direction:column;gap:3px;margin-top:4px}',
      '.pw-grid-row{display:flex;align-items:center;gap:6px}',
      '.pw-grid-k{flex:0 0 18px;font-size:11px;color:var(--pw-dim);text-align:right}',
      '.pw-grid-cells{display:grid;grid-template-columns:repeat(24,1fr);gap:2px;flex:1 1 auto;min-width:0}',
      '.pw-grid-h{font-size:9px;color:var(--pw-dim);text-align:left;line-height:1}',
      '.pw-grid-c{display:block;height:14px;border-radius:2px;background:var(--pw-h4)}',
      '.pw-grid-c.is-zero{background:var(--pw-surf)}',
      '.pw-grid-foot{margin-top:6px;font-size:11.5px;color:var(--pw-dim)}',
      '.pw-pick{display:block;padding:14px 16px;border:1px solid var(--pw-line);border-radius:10px;cursor:pointer;transition:border-color .15s,background .15s}',
      '.pw-pick:hover{border-color:var(--pw-acc);background:var(--pw-surf2)}',
      '.pw-pick-t{font-size:15px;font-weight:600;color:var(--pw-fg);margin-bottom:6px}',
      '.pw-pick-lead{margin:0 0 10px;font-size:13px;line-height:1.65;color:var(--pw-dim)}',
      '.pw-pick-meta{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--pw-dim)}',
      '.pw-pick-echo{padding:12px 0;border-top:1px solid var(--pw-line);}',
      '.pw-pick-echo:first-child{padding-top:0;border-top:0;}',
      '.pw-echo-tag{display:inline-block;padding:1px 7px;border-radius:999px;background:var(--pw-acc-soft);color:var(--pw-acc);font-size:10.5px;font-weight:600;}',
      '.pw-pick-path{color:var(--pw-acc);opacity:.85}',
      '.pw-row-hit{flex-wrap:wrap;align-items:flex-start}',
      '.pw-row-snip{flex-basis:100%;margin-top:4px;padding-left:26px;font-size:12px;line-height:1.55;color:var(--pw-dim);opacity:.9}',
      '.pw-row-btns{display:flex;align-items:center;gap:8px;margin-top:10px;}',
      '.pw-wk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin-top:12px;}',
      '.pw-wk-cell{display:flex;flex-direction:column;gap:2px;padding:9px 11px;border:1px solid var(--pw-line);border-radius:9px;}',
      '.pw-wk-k{font-size:11px;color:var(--pw-dim);}',
      '.pw-wk-cell b{font-size:17px;font-weight:600;font-variant-numeric:tabular-nums;}',
      '.pw-wk-cell em{font-size:11px;color:var(--pw-dim);font-style:normal;font-variant-numeric:tabular-nums;}',
      '.pw-wk-trend{font-size:11px;font-style:normal;margin-top:2px;}',
      '.pw-wk-trend.is-up{color:var(--pw-acc);}',
      '.pw-wk-trend.is-down{color:var(--pw-warn,#c2703c);}',
      '.pw-wk-trend.is-flat{color:var(--pw-dim);}',
      '.pw-chip-off{opacity:.4;cursor:default;}',
      '.pw-week-md{margin:10px 0 0;padding:11px 13px;border:1px solid var(--pw-line);border-radius:9px;background:var(--pw-surf);font-size:12px;line-height:1.7;white-space:pre-wrap;word-break:break-word;max-height:340px;overflow:auto;font-family:inherit;}',
      '.pw-set{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:8px 0 4px;}',
      '.pw-set-f{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--pw-dim);min-width:0;}',
      '.pw-set-f .pw-input{flex:0 0 auto;width:100%;box-sizing:border-box;}',
      '.pw-set-s{margin-top:12px;font-size:12px;font-weight:600;color:var(--pw-fg);}',
      '.pw-lanes{margin-top:12px;display:flex;flex-direction:column;gap:14px;}',
      '.pw-lane-row{display:flex;flex-direction:column;gap:6px;}',
      '.pw-lane-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;}',
      '.pw-lane-n{font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.pw-lane-st{font-size:11.5px;color:var(--pw-dim);font-variant-numeric:tabular-nums;flex:0 0 auto;}',
      '.pw-lane-st.is-ok{color:var(--pw-acc);}',
      '.pw-lane-st.is-warn{color:#c2564a;}',
      '.pw-lane-st.is-idle{color:var(--pw-dim);}',
      '.pw-lane-st.is-none{color:var(--pw-dim);opacity:.7;}',
      '.pw-lane-track{display:flex;gap:2px;align-items:center;height:12px;}',
      '.pw-lane-cell{flex:1 1 0;height:12px;border-radius:2px;background:var(--pw-surf2);display:block;}',
      '.pw-lane-cell.is-hit{background:var(--pw-acc);opacity:.82;}',
      '.pw-lane-axis{display:flex;justify-content:space-between;font-size:10px;color:var(--pw-dim);opacity:.75;}',
      '.pw-lane-foot{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:11px;color:var(--pw-dim);}',
      '.pw-lane-last{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:46ch;opacity:.85;}',
      '.pw-lane-ask{margin-top:4px;}',
      '.pw-lane-ask-t{margin:0;font-size:13px;line-height:1.7;color:var(--pw-fg);}',
      '.pw-chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px;}',
      '.pw-chip.is-on{border-color:var(--pw-acc);color:var(--pw-acc);background:var(--pw-acc-soft);font-weight:600;}',
      '.pw-lib{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px;}',
      '.pw-lib-item{display:flex;flex-direction:column;gap:3px;min-width:0;}',
      '.pw-lib-k{font-size:11px;color:var(--pw-dim);}',
      '.pw-lib-v{font-size:13.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.pw-lib-s{font-style:normal;font-size:11px;color:var(--pw-dim);}',
      '.pw-chip{appearance:none;border:1px solid var(--pw-line);background:transparent;color:var(--pw-fg);border-radius:999px;padding:4px 11px;font-size:11.5px;cursor:pointer;font-family:inherit;transition:background .16s ease,border-color .16s ease;}',
      '.pw-chip:hover{background:var(--pw-surf2);border-color:var(--pw-acc);color:var(--pw-acc);}',
      // 侧栏底部徽标：在 .pw-root 之外，拿不到 --pw-* 变量，只能吃宿主主题变量并给足回退值
      // 徽标样式全在 FOOT_CSS 里（挂 document.head）。面板 <style> 的规则是全局生效的，
      // 在这里再写一份 .pw-foot-dot 会盖掉 FOOT_CSS，所以一条都不能留。
      '.pw-ai-text{white-space:pre-wrap;word-break:break-word;margin:8px 0 0;font:inherit;line-height:1.65;}',
      '.pw-ai-qs{margin:10px 0 0;padding-left:20px;line-height:1.8;}',
      '.pw-tag-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px;}',
      '.pw-btn.is-on{border-color:var(--pw-acc);color:var(--pw-acc);background:var(--pw-acc-soft);}',
    ]
    .join('');

    return {
      inject: ['slots', 'locale'],
      apply: function (ctx) {
        let translate = t;
        try {
          ctx.effect(function () {
            return ctx.locale.register(NS, { zh: zh, en: en });
          }, 'pulsewright: dictionaries');
          const bound = ctx.locale.bind(NS);
          if (typeof bound === 'function') translate = bound;
        } catch (err) {
          translate = t;
        }
        active = translate || zh;

        function Panel(props) {
          return h(Page, props || null);
        }

        // 已并入 Personal Unity Center（@local/unity-center）：只登记进模块注册表，
        // 不再单独占用侧栏与主视图。加载顺序无关——谁先到谁建对象。
        var U = window.__UnityCenter || (window.__UnityCenter = { mods: [], subs: [] });
        U.mods = (U.mods || []).filter(function (x) { return x.id !== 'pulsewright'; });
        U.mods.push({ id: 'pulsewright', title: t('title'), order: 10, Page: Panel });
        if (typeof U.notify === 'function') U.notify();


        // 可选依赖：没有 layout 服务时徽标只做展示，点了不跳转。
        try {
          if (typeof ctx.inject === 'function') {
            ctx.inject(['layout'], function (scope) {
              FOOT_OPEN = function () {
                try {
                  if (scope && scope.layout && typeof scope.layout.selectPanel === 'function') {
                    scope.layout.selectPanel('unity-center');
                  }
                } catch (err) { /* 面板未注册时静默 */ }
              };
            });
          }
        } catch (err) { /* 静默降级 */ }

        ctx.slots.inject('sidebar.footer.action', function () {
          return ctx.slots.register(
            {
              name: 'sidebar.footer.action',
              id: 'pulsewright-foot',
              order: 90,
              label: function () { return t('title'); },
            },
            FootBadge
          );
        });
      },
    };
  },
});