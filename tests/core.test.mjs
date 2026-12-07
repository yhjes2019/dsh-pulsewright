// smoke test for the pulsewright host module
import {
  countWords,
  parseFrontmatter,
  dateFromPath,
  buildDaily,
  summarize,
  rangeWindow,
  scoreOf,
  streaks,
  weekCompare,
  bulkImportSuspect,
  pickRangeFor,
  nearestActiveDay,
  getPulse,
  linkTargetsOf,
  countLinks,
  hourHist,
  tagTop,
  tagPairs,
  noteHealth,
  weekBands,
  monthly,
  moonCells,
  lanes,
  todayView,
  vaultMap,
  healthAll,
  milestones,
  mergeSession,
  sessionSeconds,
  SCENES,
  settingsKey,
  sanitizeSettings,
  saveSettings,
  applySessions,
  isNotePath,
  demoBundle,
  demoPayload,
  createNote,
  createPulseCommands,
  exportBackup,
  writeDirName,
  cleanFolderName,
  MATERIALS,
} from '../index.js';

let pass = 0;
let fail = 0;
function ok(name, cond, detail) {
  if (cond) {
    pass += 1;
  } else {
    fail += 1;
    console.log('FAIL ' + name + (detail === undefined ? '' : ' :: ' + JSON.stringify(detail)));
  }
}

// countWords
ok('countWords cjk', countWords('今天写了三篇笔记') === 8, countWords('今天写了三篇笔记'));
ok('countWords latin', countWords('hello world again') === 3, countWords('hello world again'));
ok('countWords mixed', countWords('我用 Obsidian 写 note') === 5, countWords('我用 Obsidian 写 note'));
ok('countWords empty', countWords('') === 0);

// frontmatter
const fm = parseFrontmatter('---\ntitle: 测试\ncreated: 2026-11-20\ntags:\n  - a\n  - b\n---\n正文');
ok('fm title', fm.title === '测试', fm.title);
ok('fm tags array', Array.isArray(fm.tags) && fm.tags.length === 2, fm.tags);
ok('fm no frontmatter', Object.keys(parseFrontmatter('纯正文')).length === 0);

// dateFromPath
ok('dateFromPath dash', dateFromPath('日记/2026-11-20 复盘.md').getTime() === new Date(2026, 10, 20).getTime());
ok('dateFromPath dot', dateFromPath('2026.11.20.md').getTime() === new Date(2026, 10, 20).getTime());
ok('dateFromPath cn', dateFromPath('2026年11月20日.md').getTime() === new Date(2026, 10, 20).getTime());
ok('dateFromPath compact', dateFromPath('20261120.md').getTime() === new Date(2026, 10, 20).getTime());
ok('dateFromPath none', dateFromPath('随便一篇.md') === null);
ok('dateFromPath invalid day', dateFromPath('2026-02-31.md') === null);

// scoreOf
ok('score formula', scoreOf({ words: 1000, notes: 2, links: 4, revisions: 1 }) === 20, scoreOf({ words: 1000, notes: 2, links: 4, revisions: 1 }));
ok('score cap', scoreOf({ words: 100000, notes: 100, links: 100, revisions: 100 }) === 120);

// buildDaily / summarize / rangeWindow on synthetic notes
const notes = [];
const base = new Date(2026, 10, 5).getTime();
for (let i = 0; i < 3; i += 1) {
  notes.push({ words: 400, links: 1, createdMs: base - i * 86400000, mtimeMs: base - i * 86400000 });
}
const daily = buildDaily(notes);
const dk = base;
const win = rangeWindow('7', daily, dk);
const s = summarize(win);
ok('summarize days', s.days === 7, s.days);
ok('summarize active', s.active === 3, s.active);
ok('summarize words', s.words === 1200, s.words);
ok('summarize best', s.best === scoreOf({ words: 400, notes: 1, links: 1, revisions: 0 }), s.best);
ok('rangeWindow all', rangeWindow('all', daily, dk).length === 3, rangeWindow('all', daily, dk).length);

// streaks
const streakRes = streaks(daily, dk);
ok('streak current', streakRes.current === 3, streakRes);

// weekCompare
const wc = weekCompare(daily, dk);
ok('weekCompare has label', typeof wc.label === 'string' && wc.label.includes('/'), wc.label);

// bulkImportSuspect: one dominant day within the last 7 days
// bulkImportSuspect 内部跟 Date.now() 比「7 天内」，所以这里必须用相对现在的时间，
// 写死某个日历日会让测试在几天后自己变红（2026-12-06 就是这么红掉的）。
const todayMs = Date.now() - 86400000;
const bulk = buildDaily([{ words: 5000, links: 0, createdMs: todayMs, mtimeMs: todayMs }]);
ok('bulk detected', bulkImportSuspect(bulk) !== null, bulkImportSuspect(bulk));
ok('bulk not flagged when old', bulkImportSuspect(buildDaily([{ words: 5000, links: 0, createdMs: todayMs - 30 * 86400000, mtimeMs: todayMs - 30 * 86400000 }])) === null);

// pickRangeFor
ok('pickRangeFor recent', pickRangeFor(daily, dk).id === '7', pickRangeFor(daily, dk));
const old = buildDaily([{ words: 300, links: 0, createdMs: base - 200 * 86400000, mtimeMs: base - 200 * 86400000 }]);
ok('pickRangeFor old', pickRangeFor(old, dk).id === '365', pickRangeFor(old, dk));
const ancient = buildDaily([{ words: 300, links: 0, createdMs: base - 500 * 86400000, mtimeMs: base - 500 * 86400000 }]);
ok('pickRangeFor ancient', pickRangeFor(ancient, dk).id === 'all', pickRangeFor(ancient, dk));
ok('nearestActiveDay', nearestActiveDay(old, dk).daysAgo === 200, nearestActiveDay(old, dk));

// ---------------------------------------------------------------- views
const nb = new Date(2026, 10, 20, 9, 30).getTime();
const noteA = { path: '02_学科/甲.md', title: '甲', words: 400, links: 3, createdMs: nb, mtimeMs: nb, tags: ['dsh', '学习'], linkTargets: ['乙', '不存在的笔记'], folder: '02_学科' };
const noteB = { path: '02_学科/乙.md', title: '乙', words: 200, links: 1, createdMs: nb - 5 * 86400000, mtimeMs: nb - 5 * 86400000, tags: ['dsh', 'b站'], linkTargets: [], folder: '02_学科' };
const noteC = { path: '03_概念/丙.md', title: '丙', words: 20, links: 0, createdMs: nb - 200 * 86400000, mtimeMs: nb - 200 * 86400000, tags: [], linkTargets: [], folder: '03_概念' };
const vnotes = [noteA, noteB, noteC];
const vdaily = buildDaily(vnotes);

ok('linkTargetsOf', linkTargetsOf('[[甲]] [[乙|别名]] [[丙#小节]] ![[图.png]]').join(',') === '甲,乙,丙,图.png', linkTargetsOf('[[甲]] [[乙|别名]] [[丙#小节]] ![[图.png]]'));
ok('linkTargetsOf empty', linkTargetsOf('').length === 0 && linkTargetsOf(null).length === 0);

// 行内 code 里的 [[...]] 是语法示例，不是真链接；围栏代码块里的同理
ok('linkTargetsOf 跳过行内 code', linkTargetsOf('看 `[[主题名]]` 这样写').length === 0, linkTargetsOf('看 `[[主题名]]` 这样写'));
ok('linkTargetsOf 保留 code 外的', linkTargetsOf('`[[甲]]` 和 [[乙]]').join(',') === '乙', linkTargetsOf('`[[甲]]` 和 [[乙]]'));
ok('linkTargetsOf 双反引号也跳过', linkTargetsOf('``[[甲]]``').length === 0, linkTargetsOf('``[[甲]]``'));
ok('linkTargetsOf 不跨行', linkTargetsOf('[[没闭合\n后面很多字]]').length === 0, linkTargetsOf('[[没闭合\n后面很多字]]'));
ok('linkTargetsOf 跳过占位符', linkTargetsOf('[[...]] [[xxx]] [[?]]').length === 0, linkTargetsOf('[[...]] [[xxx]] [[?]]'));
ok('countLinks 跳过行内 code', countLinks('看 `[[主题名]]` 和 [[乙]]') === 1, countLinks('看 `[[主题名]]` 和 [[乙]]'));

const hh = hourHist(vnotes);
ok('hourHist 24 slots', hh.length === 24, hh.length);
ok('hourHist hour9', hh[9].notes === 3 && hh[9].words === 620, hh[9]);

ok('tagTop sorted', tagTop(vnotes)[0].tag === 'dsh' && tagTop(vnotes)[0].count === 2, tagTop(vnotes)[0]);
ok('tagTop counts each note once', tagTop([{ tags: ['a', 'a', 'A'] }])[0].count === 1, tagTop([{ tags: ['a', 'a', 'A'] }]));

const tp = tagPairs(vnotes);
ok('tagPairs two pairs', tp.length === 2 && tp.every((x) => x.count === 1), tp);
ok('tagPairs order stable', tp[0].a < tp[0].b || tp[0].a === tp[0].b, tp[0]);

const hC = noteHealth(noteC);
ok('noteHealth too-short', hC.issues.indexOf('too-short') >= 0, hC);
ok('noteHealth no-link', hC.issues.indexOf('no-link') >= 0, hC);
ok('noteHealth no-tag', hC.issues.indexOf('no-tag') >= 0, hC);
const hA = noteHealth(noteA);
ok('noteHealth clean note', hA.issues.length === 0 && hA.score > 0, hA);
ok('noteHealth capped 100', noteHealth({ words: 99999, links: 999, tags: ['a', 'b', 'c', 'd', 'e'] }).score === 100, noteHealth({ words: 99999, links: 999, tags: ['a'] }).score);

const wb = weekBands(vdaily, nb, 2);
ok('weekBands len', wb.length === 2, wb.length);
ok('weekBands last is current week', wb[1].words > 0, wb[1]);

const mo = monthly(vdaily, 2026);
ok('monthly 12 months', mo.months.length === 12, mo.months.length);
ok('monthly nov words', mo.months[10].words > 0, mo.months[10]);
ok('monthly may gets old note', mo.months[4].words === 20, mo.months[4]);
ok('monthly oct empty', mo.months[9].words === 0, mo.months[9]);
ok('monthly total', mo.words === 620, mo.words);

const mc = moonCells(vdaily, 2026, 11);
ok('moonCells 42', mc.cells.length === 42, mc.cells.length);
ok('moonCells lead sunday', mc.lead === 6, mc.lead);
ok('moonCells days 30', mc.days === 30, mc.days);
ok('moonCells has score', mc.cells.some((c) => c.inMonth && c.words > 0), mc.cells.filter((c) => c.words > 0));

const lnStale = lanes(vnotes, nb, { minWords: 50, staleDays: 90 });
const lnAll = lanes(vnotes, nb, { minWords: 10, staleDays: 90 });
ok('lanes includes stale note', lnAll.some((x) => x.title === '丙' && x.stale === true), lnAll.map((x) => [x.title, x.daysAgo, x.stale]));
ok('lanes skips short note', lnStale.every((x) => x.title !== '丙'), lnStale.map((x) => x.title));
const lnYoung = lanes([noteA, noteB], nb, { minWords: 50, staleDays: 90, limit: 4 });
ok('lanes never empty', lnYoung.length === 2, lnYoung.length);
ok('lanes young flag false', lnYoung.every((x) => x.stale === false), lnYoung.map((x) => x.stale));
ok('lanes respects limit', lanes(vnotes, nb, { limit: 1 }).length === 1);

const tv = todayView(vnotes, vdaily, nb);
ok('todayView new', tv.newCount === 1 && tv.items[0].title === '甲', tv.newCount);
ok('todayView key', tv.key === '2026-11-20', tv.key);
ok('todayView entry', tv.entry && tv.entry.words === 400, tv.entry);

const vm = vaultMap(vnotes, 12);
ok('vaultMap dirs', vm.totals.dirs === 2, vm.totals);
ok('vaultMap dir rows', vm.dirs.length === 2 && vm.dirs[0].folder === '02_学科', vm.dirs);
ok('vaultMap orphan', vm.orphans.some((x) => x.title === '甲'), vm.orphans.map((x) => x.title));
ok('vaultMap break', vm.totals.breaks === 1, vm.totals);
const vm4 = vaultMap(vnotes, 12, Date.now());
ok('vaultMap 传 nowMs 后孤儿分数带 grade',
  vm4.orphans.every((x) => ['A', 'B', 'C', 'D'].indexOf(x.health.grade) >= 0),
  JSON.stringify(vm4.orphans.map((x) => x.health)));
ok('vaultMap 孤儿分数与 healthAll 一致',
  (() => {
    const all = healthAll(vnotes, Date.now());
    const byPath = new Map(all.map((x) => [x.path, x.score]));
    return vm4.orphans.every((x) => byPath.get(x.path) === x.health.score);
  })(),
  JSON.stringify(vm4.orphans.map((x) => [x.path, x.health.score])));

const ms = milestones(vnotes, vdaily, nb);
ok('milestones words', ms.totalWords === 620, ms.totalWords);
ok('milestones notes', ms.totalNotes === 3, ms.totalNotes);
ok('milestones firstKey', ms.firstKey === '2026-05-04', ms.firstKey);
ok('milestones bestDay', ms.bestDay && ms.bestDay.words === 400, ms.bestDay);

// 区间窗口：长度、日键唯一、日期连续（按日历推进，跨夏令时也不跳天）
const w30 = rangeWindow('30', vdaily, nb);
ok('rangeWindow 30 长度', w30.length === 30, w30.length);
ok('rangeWindow 末项是今天', w30[w30.length - 1].key === '2026-11-20', w30[w30.length - 1].key);
ok('rangeWindow 日键唯一', new Set(w30.map((d) => d.key)).size === 30, new Set(w30.map((d) => d.key)).size);
ok('rangeWindow 日期连续', w30.every((d, i) => {
  if (i === 0) return true;
  const prev = new Date(w30[i - 1].key + 'T00:00:00');
  const cur = new Date(d.key + 'T00:00:00');
  prev.setDate(prev.getDate() + 1);
  return prev.getTime() === cur.getTime();
}), w30.slice(0, 3).map((d) => d.key));

const oldDaily = Object.assign({}, vdaily, { '2020-01-01': { words: 10, notes: 1, links: 0, revisions: 0 } });
const wAll = rangeWindow('all', oldDaily, nb);
ok('rangeWindow all 有上限', wAll.length === 400, wAll.length);
ok('rangeWindow all 不含 2020', !wAll.some((d) => d.key === '2020-01-01'), wAll[0].key);
ok('rangeWindow all 末项是今天', wAll[wAll.length - 1].key === '2026-11-20', wAll[wAll.length - 1].key);

// ---- 专注会话：合并、时长、注入
// 5 分钟以内的两次改动算同一段，超过就开新段
const GAP = 5 * 60000;
const t0 = new Date('2026-11-20T09:00:00').getTime();
let sess = mergeSession([], t0, GAP);
ok('mergeSession 空列表起一段', sess.length === 1 && sess[0][0] === t0 && sess[0][1] === t0, sess);
sess = mergeSession(sess, t0 + 2 * 60000, GAP);
ok('mergeSession 间隔内续段', sess.length === 1 && sess[0][1] === t0 + 2 * 60000, sess);
sess = mergeSession(sess, t0 + 2 * 60000 + GAP + 1, GAP);
ok('mergeSession 超间隔开新段', sess.length === 2, sess.length);
ok('mergeSession 新段起点正确', sess[1][0] === t0 + 2 * 60000 + GAP + 1, sess[1]);
const back = mergeSession(sess, t0 - 60000, GAP);
ok('mergeSession 时钟回拨插到开头', back.length === 3 && back[0][0] === t0 - 60000, back[0]);
ok('mergeSession 不改入参', sess.length === 2, sess.length);
// 单点会话按 1 分钟算，否则一堆 0 秒段会得出「专注 0 秒」
ok('sessionSeconds 单点算 60 秒', sessionSeconds([[t0, t0]]) === 60, sessionSeconds([[t0, t0]]));
ok('sessionSeconds 区间按实数', sessionSeconds([[t0, t0 + 90 * 1000]]) === 90, sessionSeconds([[t0, t0 + 90 * 1000]]));
ok('sessionSeconds 累加多段', Math.round(sessionSeconds([[t0, t0 + 60000], [t0 + 600000, t0 + 720000]])) === 180, sessionSeconds([[t0, t0 + 60000], [t0 + 600000, t0 + 720000]]));
ok('sessionSeconds 空/非法返回 0', sessionSeconds(null) === 0 && sessionSeconds([]) === 0, 'x');
// 有实测用实测，没有就按词数估（每字 0.6 秒，封顶 6 小时）
const dA = applySessions({ '2026-11-20': { words: 1000, notes: 2, links: 1, revisions: 0 } }, { '2026-11-20': [[t0, t0 + 25 * 60000]] });
ok('applySessions 实测优先', dA['2026-11-20'].focusSec === 1500 && dA['2026-11-20'].timeQuality === 'measured', dA['2026-11-20']);
const dB = applySessions({ '2026-11-20': { words: 1000, notes: 2, links: 1, revisions: 0 } }, {});
ok('applySessions 无会话走估算', dB['2026-11-20'].focusSec === 600 && dB['2026-11-20'].timeQuality === 'estimated', dB['2026-11-20']);
const dC = applySessions({ '2026-11-20': { words: 999999, notes: 1, links: 0, revisions: 0 } }, {});
ok('applySessions 估算封顶 6 小时', dC['2026-11-20'].focusSec === 6 * 3600, dC['2026-11-20'].focusSec);
// 只有 .md 算写作：Obsidian 的缓存/缩略图全算进去会把时长虚增几倍
ok('isNotePath 认 .md', isNotePath('01_收件箱/a.md') === true && isNotePath('a.MD') === true, 'x');
ok('isNotePath 排除 .obsidian', isNotePath('.obsidian/workspace.json') === false && isNotePath('x/.obsidian/app.json') === false, 'x');
ok('isNotePath 排除 .trash', isNotePath('.trash/a.md') === false && isNotePath('x/.trash/a.md') === false, 'x');
ok('isNotePath 排除非 md', isNotePath('a.png') === false && isNotePath('') === false, 'x');
ok('isNotePath 兼容反斜杠', isNotePath('01_收件箱\\a.md') === true, 'x');

// ---------------------------------------------------------------- 画风（第 44 轮）
ok('SCENES 四种画风', Array.isArray(SCENES) && SCENES.join(',') === 'pixel,ink,mono,star', SCENES);
ok('sanitizeSettings 默认 pixel', sanitizeSettings({}).sceneStyle === 'pixel', sanitizeSettings({}).sceneStyle);
ok('sanitizeSettings 认 ink', sanitizeSettings({ sceneStyle: 'ink' }).sceneStyle === 'ink', 'x');
ok('sanitizeSettings 挡脏值', sanitizeSettings({ sceneStyle: 'chrome' }).sceneStyle === 'pixel', 'x');
{
  // 画风只影响观感：改它不该让 settingsKey 变化，否则换一次皮就整库重扫
  const before = settingsKey();
  const saved = saveSettings({ sceneStyle: 'star' });
  ok('saveSettings 落 sceneStyle', saved.sceneStyle === 'star', saved.sceneStyle);
  ok('画风不进 settingsKey', settingsKey() === before, [before, settingsKey()]);
  // 真影响扫描的字段必须进 settingsKey
  saveSettings({ staleDays: 77 });
  ok('staleDays 进 settingsKey', settingsKey() !== before, 'x');
  saveSettings({ staleDays: 90, sceneStyle: 'pixel' });
  ok('复位后 settingsKey 回到原值', settingsKey() === before, settingsKey());
}

// ---------------------------------------------------------------- 卡片材质（第 50 轮）
ok('MATERIALS 两种材质', Array.isArray(MATERIALS) && MATERIALS.join(',') === 'frosted,acrylic', MATERIALS);
ok('sanitizeSettings 默认 frosted', sanitizeSettings({}).materialStyle === 'frosted', sanitizeSettings({}).materialStyle);
ok('sanitizeSettings 认 acrylic', sanitizeSettings({ materialStyle: 'acrylic' }).materialStyle === 'acrylic', 'x');
ok('sanitizeSettings 挡脏值', sanitizeSettings({ materialStyle: 'glass' }).materialStyle === 'frosted', 'x');
{
  // 材质和画风一样只影响观感：不进 settingsKey，切一次不该整库重扫
  const before = settingsKey();
  const saved = saveSettings({ materialStyle: 'acrylic' });
  ok('saveSettings 落 materialStyle', saved.materialStyle === 'acrylic', saved.materialStyle);
  ok('材质不进 settingsKey', settingsKey() === before, [before, settingsKey()]);
  saveSettings({ materialStyle: 'frosted' });
}

// ---------------------------------------------------------------- 示例数据 / 新建笔记（第 45 轮）
{
  const NOW = Date.UTC(2026, 11, 7, 4, 0, 0);
  const a = demoBundle(NOW);
  const b = demoBundle(NOW);
  ok('demoBundle 有 16 篇示例笔记', a.notes.length === 16, a.notes.length);
  ok('demoBundle 两次同 nowMs 结果一致', JSON.stringify(a.daily) === JSON.stringify(b.daily), 'x');
  // 90 天里故意留 3 个空档，正好 87 天有数据
  ok('demoBundle 有 87 天日数据', Object.keys(a.daily).length === 87, Object.keys(a.daily).length);
  ok('demoBundle 日数据都有 words', Object.keys(a.daily).every(k => a.daily[k].words > 0), 'x');
  ok('demoBundle 会话标成 measured', Object.keys(a.daily).every(k => a.daily[k].timeQuality === 'measured'), 'x');
  ok('demoBundle 每条笔记都有 body', a.notes.every(n => typeof n.body === 'string' && n.body.length > 0), 'x');
  ok('demoBundle body 不可枚举', a.notes.every(n => !Object.keys(n).includes('body')), 'x');
  ok('demoBundle 有一条故意断链', a.notes.some(n => (n.linkTargets || []).includes('不存在的笔记')), 'x');
  ok('demoBundle 笔记都有 words', a.notes.every(n => n.words > 0), 'x');

  const p = demoPayload('90', NOW);
  ok('demoPayload 标 demo', p.demo === true, p.demo);
  ok('demoPayload vault 源是 demo', p.vault && p.vault.source === 'demo', p.vault && p.vault.source);
  ok('demoPayload 不暴露库路径', p.vault && p.vault.path === '', p.vault && p.vault.path);
  ok('demoPayload 有 views', Boolean(p.views && p.views.today && p.views.insight), Object.keys(p.views || {}).length);
  ok('demoPayload days 长度 90', p.days.length === 90, p.days.length);
  ok('demoPayload 健康度算得出来', p.views.insight.healthStats.total === 16, p.views.insight.healthStats.total);
}

{
  const os = await import('node:os');
  const fsp = await import('node:fs');
  const path = await import('node:path');
  const dir = fsp.mkdtempSync(path.join(os.tmpdir(), 'pw-newnote-'));
  try {
    const n1 = createNote(dir, Date.UTC(2026, 11, 7, 4, 0, 0));
    ok('createNote 建出文件', fsp.existsSync(path.join(dir, n1)), n1);
    ok('createNote 文件名带日期', /^未命名-\d{4}-\d{2}-\d{2}-\d{4}\.md$/.test(n1), n1);
    ok('createNote 内容是空的', fsp.readFileSync(path.join(dir, n1), 'utf8') === '', 'x');
    const n2 = createNote(dir, Date.UTC(2026, 11, 7, 4, 0, 0));
    ok('createNote 同名不覆盖', n2 !== n1 && fsp.existsSync(path.join(dir, n2)), [n1, n2]);
    ok('createNote 序号后缀', /-2\.md$/.test(n2), n2);
  } finally {
    fsp.rmSync(dir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------- slash 命令（第 46 轮）
{
  const os = await import('node:os');
  const fsp = await import('node:fs');
  const path = await import('node:path');
  const dir = fsp.mkdtempSync(path.join(os.tmpdir(), 'pw-cmd-'));
  const vault = path.join(dir, 'vault');
  fsp.mkdirSync(vault, { recursive: true });
  const prevProfile = process.env.DSH_PROFILE_DIR;
  const prevVault = process.env.PULSEWRIGHT_VAULT;
  process.env.DSH_PROFILE_DIR = path.join(dir, 'profile');
  process.env.PULSEWRIGHT_VAULT = vault;
  try {
    const cmds = createPulseCommands();
    ok('命令有六条', cmds.length === 6, cmds.length);
    const byName = {};
    for (const c of cmds) byName[c.name] = c;
    ok('命令名 /pulse', Boolean(byName.pulse), Object.keys(byName));
    ok('命令名 /pulse-memo', Boolean(byName['pulse-memo']), Object.keys(byName));
    ok('命令名 /pulse-rescan', Boolean(byName['pulse-rescan']), Object.keys(byName));
    ok('命令名 /pulse-export', Boolean(byName['pulse-export']), Object.keys(byName));
    ok('命令名 /pulse-map', Boolean(byName['pulse-map']), Object.keys(byName));
    ok('命令名 /pulse-insight', Boolean(byName['pulse-insight']), Object.keys(byName));
    ok('每条命令都有 description', cmds.every(c => typeof c.description === 'string' && c.description.length > 0), 'x');
    ok('每条命令都有 input.hint', cmds.every(c => c.input && typeof c.input.hint === 'string' && c.input.hint.length > 0), 'x');

    const bad = await byName.pulse.handler({ rawInput: 'xx' });
    ok('/pulse 非法区间报用法', bad.kind === 'error' && bad.text.indexOf('/pulse') >= 0, bad);

    const emptyMemo = await byName['pulse-memo'].handler({ rawInput: '   ' });
    ok('/pulse-memo 空输入报用法', emptyMemo.kind === 'error', emptyMemo);

    const wrote = await byName['pulse-memo'].handler({ rawInput: '从命令记一条' });
    ok('/pulse-memo 写入成功', wrote.kind === 'success', wrote);
    ok('/pulse-memo 回显条数', /1\/\d+/.test(wrote.text), wrote.text);

    const empty = await byName.pulse.handler({ rawInput: '' });
    ok('/pulse 空库不崩', empty.kind === 'error' || empty.kind === 'success', empty.kind);
    for (const nm of ['pulse-rescan', 'pulse-export', 'pulse-map', 'pulse-insight']) {
      const r = await byName[nm].handler({});
      ok('/' + nm + ' 空库不崩', r && (r.kind === 'error' || r.kind === 'success') && typeof r.text === 'string', r);
    }

    fsp.writeFileSync(path.join(vault, 'a.md'), '# 测试笔记\n\n' + '写'.repeat(120) + '\n[[b]]\n', 'utf8');
    fsp.writeFileSync(path.join(vault, 'b.md'), '# 另一篇\n\n' + '字'.repeat(80) + '\n', 'utf8');
    const got = await byName.pulse.handler({ rawInput: '30' });
    ok('/pulse 有库时成功', got.kind === 'success', got);
    ok('/pulse 文本含库名', got.kind === 'success' && got.text.indexOf('vault') >= 0, got.text && got.text.slice(0, 80));
    ok('/pulse 文本含扫描行', got.kind === 'success' && /扫描 \d+ 篇/.test(got.text), got.text);

    // ---- 第 53 轮：rescan / export / map / insight
    const rs = await byName['pulse-rescan'].handler({});
    ok('/pulse-rescan 成功', rs.kind === 'success', rs);
    ok('/pulse-rescan 文本含文件数', rs.kind === 'success' && /文件 \d+ 篇/.test(rs.text), rs.text && rs.text.slice(0, 120));
    ok('/pulse-rescan 文本含近 30 天', rs.kind === 'success' && rs.text.indexOf('近 30 天') >= 0, rs.text);

    const badExp = await byName['pulse-export'].handler({ rawInput: 'xls' });
    ok('/pulse-export 非法参数报用法', badExp.kind === 'error' && badExp.text.indexOf('csv') >= 0, badExp);

    const expCsv = await byName['pulse-export'].handler({ rawInput: 'csv' });
    ok('/pulse-export csv 成功', expCsv.kind === 'success', expCsv);
    ok('/pulse-export csv 文本含文件名', expCsv.kind === 'success' && /\.csv/.test(expCsv.text), expCsv.text);
    const csvName = expCsv.kind === 'success' ? expCsv.text.replace(/^[^：]*：/, '').replace(/（.*$/, '') : '';
    ok('/pulse-export csv 文件真的落盘', Boolean(csvName) && fsp.existsSync(path.join(vault, csvName)), csvName);

    const expJson = await byName['pulse-export'].handler({ rawInput: 'json' });
    ok('/pulse-export json 成功', expJson.kind === 'success', expJson);
    const jsonName = expJson.kind === 'success' ? expJson.text.replace(/^[^：]*：/, '') : '';
    ok('/pulse-export json 文件真的落盘', Boolean(jsonName) && fsp.existsSync(path.join(vault, jsonName)), jsonName);

    const expMap = await byName['pulse-export'].handler({ rawInput: 'map' });
    ok('/pulse-export map 成功', expMap.kind === 'success', expMap);

    const expWeek = await byName['pulse-export'].handler({ rawInput: 'week' });
    ok('/pulse-export week 成功', expWeek.kind === 'success', expWeek);
    ok('/pulse-export week 文本含本周', expWeek.kind === 'success' && expWeek.text.indexOf('本周') >= 0, expWeek.text);

    const mp = await byName['pulse-map'].handler({});
    ok('/pulse-map 成功', mp.kind === 'success', mp);
    ok('/pulse-map 文本含孤儿', mp.kind === 'success' && mp.text.indexOf('孤儿') >= 0, mp.text && mp.text.slice(0, 120));

    const ins = await byName['pulse-insight'].handler({});
    ok('/pulse-insight 成功', ins.kind === 'success', ins);
    ok('/pulse-insight 文本含健康度', ins.kind === 'success' && ins.text.indexOf('健康度') >= 0, ins.text && ins.text.slice(0, 120));
  } finally {
    if (prevProfile === undefined) delete process.env.DSH_PROFILE_DIR; else process.env.DSH_PROFILE_DIR = prevProfile;
    if (prevVault === undefined) delete process.env.PULSEWRIGHT_VAULT; else process.env.PULSEWRIGHT_VAULT = prevVault;
    fsp.rmSync(dir, { recursive: true, force: true });
  }
}

// ---- 备份隐私开关（第 47 轮）
{
  const memos = [{ at: 1, text: '私密内容' }];
  const off = JSON.parse(exportBackup('/v', memos, 1000));
  ok('备份默认不含速记正文', Array.isArray(off.memos) && off.memos.length === 0, off.memos);
  ok('备份默认不含设置项', off.settings === undefined, off.settings);
  ok('备份 omitted 标注两项', off.omitted.indexOf('memos') >= 0 && off.omitted.indexOf('settings') >= 0, off.omitted);
  const on = JSON.parse(exportBackup('/v', memos, 1000, { includeMemos: true, includeSettings: true }));
  ok('备份可含速记正文', on.memos.length === 1 && on.memos[0].text === '私密内容', on.memos);
  ok('备份可含设置项', on.settings && typeof on.settings.scoreCap === 'number', on.settings && on.settings.scoreCap);
  ok('备份含设置时 omitted 为空', Array.isArray(on.omitted) && on.omitted.length === 0, on.omitted);
  ok('备份仍带基础字段', on.app === 'pulsewright' && on.at === 1000 && on.vault.path === '/v', on);
}

// ---- 写入子目录（第 48 轮）。不碰配置文件，只验纯函数与当前生效值。
{
  ok('cleanFolderName 去路径分隔符', cleanFolderName('a/b\\c') === 'abc', cleanFolderName('a/b\\c'));
  ok('cleanFolderName 去通配字符', cleanFolderName('x*y?z') === 'xyz', cleanFolderName('x*y?z'));
  ok('cleanFolderName 空值回默认', cleanFolderName('') === 'Pulsewright', cleanFolderName(''));
  ok('cleanFolderName 点回默认', cleanFolderName('..') === 'Pulsewright', cleanFolderName('..'));
  ok('cleanFolderName 截断 60 字', cleanFolderName('x'.repeat(90)).length === 60);
  ok('sanitizeSettings 清洗 dataFolder', sanitizeSettings({ dataFolder: 'My/Pulse' }).dataFolder === 'MyPulse');
  ok('sanitizeSettings 默认 dataFolder', sanitizeSettings({}).dataFolder === 'Pulsewright');
  ok('writeDirName 返回非空串', typeof writeDirName() === 'string' && writeDirName().length > 0, writeDirName());
  ok('trackLive 默认开', sanitizeSettings({}).trackLive === true);
  ok('trackLive 关掉保留', sanitizeSettings({ trackLive: false }).trackLive === false);
  ok("trackLive 字符串 'false' 视为关", sanitizeSettings({ trackLive: 'false' }).trackLive === false);
  ok('trackLive 其他值视为开', sanitizeSettings({ trackLive: 'yes' }).trackLive === true);
}

// live vault read (only if it exists)
const pulse = await getPulse('90', false, Date.now());
ok('live pulse ok', pulse.ok === true, pulse.error || pulse.message);
if (pulse.ok) {
  ok('live has files', pulse.vault.files > 0, pulse.vault.files);
  ok('live days length', pulse.days.length === 90, pulse.days.length);
  ok('live summary active > 0', pulse.summary.active > 0, pulse.summary);
  ok('live range auto', pulse.ranges.length === 5);
  console.log(
    'live: files=' + pulse.vault.files + ' range=' + pulse.range + ' active=' + pulse.summary.active + ' words=' + pulse.summary.words + ' streak=' + pulse.streak.current + ' compare=' + pulse.compare.now.words + '/' + pulse.compare.prev.words + ' scan=' + pulse.scan.ms + 'ms notice=' + JSON.stringify(pulse.notice),
  );
  // second call must hit the incremental cache and be much faster
  const again = await getPulse('90', false, Date.now());
  console.log('cached scan=' + again.scan.ms + 'ms');
  ok('cache reuse', again.scan.ms <= pulse.scan.ms + 5, [pulse.scan.ms, again.scan.ms]);
}

console.log('pass ' + pass + ' fail ' + fail);
process.exit(fail ? 1 : 0);