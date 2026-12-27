// @local/pulsewright — Host side
// Reads a local Obsidian vault, computes per-day writing pulse, serves it over HTTP
// and exposes two agent tools. Read-only: no note is ever written.
import { promises as fsp, readFileSync, writeFileSync, mkdirSync, existsSync, renameSync, statSync, watch } from 'node:fs';
import { join, resolve, relative, sep, basename } from 'node:path';
import { homedir } from 'node:os';

const ROUTE_PREFIX = '/pulsewright';
const SCORE_CAP = 120;
const MAX_WORDS_PER_NOTE = 4000;
// 自定义赛道的横条铺几天：12 周够看出「这条线到底还活着没」，再多就糊成一片
const LANE_SERIES_DAYS = 84;
const WEEKDAY_CN = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const TOP_NOTES = 8;
const HEAT_DAYS = 182;

// 11 个页签的派生视图只跟「笔记集合 + 当天日期」有关，与区间无关。
// scanVault 每次真扫描都会新建 notes 数组，所以拿数组本身当 WeakMap 键就等于自动失效；
// 同一天内反复切区间/切页签不再重算这一坨（原本约 80ms）。
const viewsCache = new WeakMap();

// safety / performance ceilings (红队项：无上限 ⇒ 巨型库可拖死进程)
const MAX_FILES = 5000;              // 单次扫描最多收集的 md 文件数
const MAX_FILE_BYTES = 1536 * 1024;  // 单篇超过 1.5MB 只记元数据、不读正文
const MAX_DEPTH = 8;                 // 目录递归深度
const MIN_FORCE_MS = 3000;           // 两次强制全量扫描的最小间隔（force 节流）
const SCAN_TTL_MS = 1500;            // 非强制请求复用上次扫描的窗口（连点区间/页签不重复扫盘）
const MAX_DAYS_ALL = 400;            // range=all 时最多回溯的天数（防超大 payload）

// 真实编辑会话：文件系统只告诉我们「刚刚有人改了」，所以两次改动相隔多久算同一段
// 是唯一的旋钮。5 分钟和 Obsidian 端 sessionGapMin 默认值一致，两边数字对得上。
const SESSION_GAP_MIN = 5;
const MAX_SESSIONS_PER_DAY = 400;    // 一天最多留 400 段，狂点保存也不会撑爆配置
const SESSION_KEEP_DAYS = 120;       // 会话明细只留 120 天
const FOCUS_DEBOUNCE_MS = 800;       // 一次保存常连发 3-4 个事件，合并成一个时间戳
const FOCUS_FLUSH_MS = 3000;         // 写盘防抖：边写边存会把磁盘打满

// ---------------------------------------------------------------- settings
// 与 Obsidian 端设置页对齐的那几项。默认值刻意等于原来写死的常量，
// 这样没配过的库跑出来的数字和 1.2.0 完全一致（回归测试不受影响）。
// 画风只影响观感，不进 settingsKey，换画风不触发重扫
const SCENES = ['pixel', 'ink', 'mono', 'star'];
// 卡片表面质感：毛玻璃 / 亚克力。和画风一样只影响观感，不进 settingsKey
const MATERIALS = ['frosted', 'acrylic'];

const DEFAULT_SETTINGS = {
  scoreCap: SCORE_CAP,
  maxWordsPerNote: MAX_WORDS_PER_NOTE,
  excludeFrontmatter: '',
  retentionDays: 0,
  staleDays: 90,
  sessionGapMin: 5,
  sceneStyle: 'pixel',
  materialStyle: 'frosted',
  weights: { wordsPerPoint: 200, note: 4, link: 1.5, revision: 1 },
  excludedFolders: '',
  // 导出/备份的隐私开关：默认都不带出去，和 Obsidian 端一致
  exportIncludeSettings: false,
  includeMemosInBackup: false,
  // 导出与周报写进库里的哪个子目录（Obsidian 端叫 dataFolder）
  dataFolder: 'Pulsewright',
  // 是否用文件系统事件记录真实专注时长；关掉后只按字数估算
  trackLive: true,
};

function num(v, fallback, min, max) {
  const x = Number(v);
  if (!isFinite(x)) return fallback;
  return Math.min(max, Math.max(min, x));
}

function round2(v) {
  return Math.round(v * 100) / 100;
}

function splitList(v, max) {
  return String(v == null ? '' : v)
    .split(/[,，;；\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, max)
    .join(', ');
}

/** 目录名清洗：只留一段，去掉路径分隔符与控制字符；空则回默认 */
function cleanFolderName(v) {
  const s = String(v == null ? '' : v).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').trim().slice(0, 60);
  if (!s || s === '.' || s === '..') return DEFAULT_SETTINGS.dataFolder;
  return s;
}

function sanitizeSettings(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const w = Object.assign({}, DEFAULT_SETTINGS.weights, r.weights && typeof r.weights === 'object' ? r.weights : {});
  return {
    scoreCap: Math.round(num(r.scoreCap, DEFAULT_SETTINGS.scoreCap, 20, 1000)),
    maxWordsPerNote: Math.round(num(r.maxWordsPerNote, DEFAULT_SETTINGS.maxWordsPerNote, 100, 200000)),
    excludeFrontmatter: splitList(r.excludeFrontmatter, 20),
    retentionDays: Math.round(num(r.retentionDays, DEFAULT_SETTINGS.retentionDays, 0, 3650)),
    staleDays: Math.round(num(r.staleDays, DEFAULT_SETTINGS.staleDays, 1, 3650)),
    sessionGapMin: Math.round(num(r.sessionGapMin, DEFAULT_SETTINGS.sessionGapMin, 1, 120)),
    sceneStyle: SCENES.includes(String(r.sceneStyle || '')) ? String(r.sceneStyle) : 'pixel',
    materialStyle: MATERIALS.includes(String(r.materialStyle || '')) ? String(r.materialStyle) : 'frosted',
    weights: {
      wordsPerPoint: Math.round(num(w.wordsPerPoint, 200, 1, 20000)),
      note: round2(num(w.note, 4, 0, 100)),
      link: round2(num(w.link, 1.5, 0, 100)),
      revision: round2(num(w.revision, 1, 0, 100)),
    },
    excludedFolders: splitList(r.excludedFolders, 40),
    exportIncludeSettings: r.exportIncludeSettings === true || r.exportIncludeSettings === 'true',
    includeMemosInBackup: r.includeMemosInBackup === true || r.includeMemosInBackup === 'true',
    dataFolder: cleanFolderName(r.dataFolder),
    trackLive: r.trackLive !== false && r.trackLive !== 'false',
  };
}

let ACTIVE_SETTINGS = sanitizeSettings({});

function loadSettings() {
  ACTIVE_SETTINGS = sanitizeSettings(Object.assign({}, DEFAULT_SETTINGS, readConfig().settings || {}));
  return ACTIVE_SETTINGS;
}

function saveSettings(raw) {
  const next = sanitizeSettings(Object.assign({}, ACTIVE_SETTINGS, raw || {}));
  writeConfig({ settings: next });
  ACTIVE_SETTINGS = next;
  return next;
}

/** 设置指纹：只收真正影响扫描与计分的字段。画风这类纯观感项改一次不该整库重扫。 */
function settingsKey() {
  const s = ACTIVE_SETTINGS;
  return JSON.stringify([
    s.scoreCap, s.maxWordsPerNote, s.excludeFrontmatter, s.retentionDays,
    s.staleDays, s.sessionGapMin, s.weights, s.excludedFolders,
    // dataFolder 改变会改变扫描跳过哪一段，必须进 key
    s.dataFolder,
  ]);
}

/** 路径命中排除目录：整段目录名匹配，避免 '07' 误杀 '071_xxx' */
function excludedHit(relPath) {
  const list = ACTIVE_SETTINGS.excludedFolders;
  if (!list) return false;
  const p = '/' + String(relPath || '').split(sep).join('/');
  for (const raw of list.split(',')) {
    const seg = raw.trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
    if (!seg) continue;
    if (p === '/' + seg || p.indexOf('/' + seg + '/') !== -1) return true;
  }
  return false;
}

/** frontmatter 排除：字段存在且值不是 false/0/no/off/null 才算排除 */
function excludedByFrontmatter(fm, o) {
  const list = (o && o.excludeFrontmatter) || '';
  if (!list || !fm) return false;
  for (const raw of list.split(',')) {
    const key = raw.trim();
    if (!key) continue;
    if (!Object.prototype.hasOwnProperty.call(fm, key)) continue;
    let v = fm[key];
    if (Array.isArray(v)) v = v.join(' ');
    const sv = String(v == null ? '' : v).trim();
    if (!sv) continue;
    if (/^(false|0|no|off|null|空)$/i.test(sv)) continue;
    return true;
  }
  return false;
}

const RANGES = ['7', '30', '90', '365', 'all'];
const RANGE_LABEL = { 7: '近 7 天', 30: '近 30 天', 90: '近 90 天', 365: '近一年', all: '全部' };
const SKIP_DIRS = new Set(['.obsidian', '.trash', '.git', '.hg', '.svn', 'node_modules', '.stfolder', '.DS_Store', 'Pulsewright']);
const DEFAULT_VAULTS = [
  'D:\\Deepseek Harness\\projects\\memory\\ObsidianVault',
  join(homedir(), 'Documents', 'Obsidian'),
];

// ---------------------------------------------------------------- utilities

function pad2(n) {
  return n < 10 ? '0' + n : String(n);
}

function dayKeyOf(ms) {
  const d = new Date(ms);
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

function startOfDay(d) {
  const x = new Date(d.getTime());
  x.setHours(0, 0, 0, 0);
  return x;
}

const KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseKey(key) {
  if (typeof key !== 'string') return null;
  const m = KEY_RE.exec(key);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const t = new Date(y, mo - 1, d);
  if (t.getFullYear() !== y || t.getMonth() !== mo - 1 || t.getDate() !== d) return null;
  return t;
}

function parseDateStr(v) {
  if (typeof v !== 'string') return null;
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v.trim());
  if (!m) return null;
  return parseKey(m[1] + '-' + pad2(Number(m[2])) + '-' + pad2(Number(m[3])));
}

/** Pull a date out of a note path: 2026-11-20 / 2026.11.20 / 2026_11_20 / 2026年11月20日 / 20261120 */
function dateFromPath(path) {
  if (typeof path !== 'string') return null;
  const patterns = [
    /(\d{4})[-_.](\d{1,2})[-_.](\d{1,2})/,
    /(\d{4})年(\d{1,2})月(\d{1,2})日/,
    /\b(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\b/,
  ];
  for (const re of patterns) {
    const m = re.exec(path);
    if (!m) continue;
    const y = Number(m[1]);
    if (y < 1990 || y > 2099) continue;
    const key = y + '-' + pad2(Number(m[2])) + '-' + pad2(Number(m[3]));
    const t = parseKey(key);
    if (t) return t;
  }
  return null;
}

const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g;
const LATIN_RE = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

/** CJK characters count as one word each; latin runs count as one word each. */
function countWords(text) {
  if (!text) return 0;
  const cjk = text.match(CJK_RE);
  const rest = text.replace(CJK_RE, ' ');
  const latin = rest.match(LATIN_RE);
  return (cjk ? cjk.length : 0) + (latin ? latin.length : 0);
}

function parseFrontmatter(text) {
  const out = {};
  if (typeof text !== 'string') return out;
  if (!text.startsWith('---')) return out;
  const end = text.indexOf('\n---', 3);
  if (end < 0) return out;
  const block = text.slice(3, end);
  let lastKey = null;
  for (const rawLine of block.split(/\r?\n/)) {
    const line = rawLine.replace(/\s+$/, '');
    if (!line) continue;
    const m = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (m) {
      lastKey = m[1].toLowerCase();
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      // 行内数组：tags: ["a", "b"]
      if (v.startsWith('[') && v.endsWith(']')) {
        const inner = v.slice(1, -1).trim();
        out[lastKey] = inner
          ? inner
              .split(',')
              .map((s) => s.trim().replace(/^["']|["']$/g, ''))
              .filter(Boolean)
          : [];
        continue;
      }
      out[lastKey] = v;
      continue;
    }
    const item = /^\s*-\s+(.*)$/.exec(line);
    if (item && lastKey) {
      if (!Array.isArray(out[lastKey])) out[lastKey] = [];
      out[lastKey].push(item[1].trim().replace(/^["']|["']$/g, ''));
    }
  }
  return out;
}

function bodyOf(text) {
  if (typeof text !== 'string') return '';
  if (!text.startsWith('---')) return text;
  const end = text.indexOf('\n---', 3);
  if (end < 0) return text;
  const after = text.indexOf('\n', end + 4);
  return after < 0 ? '' : text.slice(after + 1);
}

function countLinks(text) {
  if (!text) return 0;
  const re = /!?\[\[(?![\[\]])([^\]\n]{1,200})\]\]/g;
  let n = 0;
  let mm = re.exec(text);
  while (mm) {
    if (!isInCodeSpan(text, mm.index, mm[0].length)) n++;
    mm = re.exec(text);
  }
  const md = text.match(/\]\(([^)\s]+\.md)(?:#[^)]*)?\)/g);
  if (md) n += md.length;
  return n;
}

/** 匹配两端紧贴反引号 = 写在行内 code 里，不是真链接（Obsidian 也不把 code 里的双链算链接） */
function isInCodeSpan(text, idx, len) {
  let a = idx - 1;
  while (a >= 0 && text[a] === '`') a--;
  const before = idx - 1 - a;
  let b = idx + len;
  while (b < text.length && text[b] === '`') b++;
  const after = b - (idx + len);
  return before > 0 && after > 0;
}

/** 明显的占位写法：... / … / xxx / 纯符号，不是真笔记名 */
function isPlaceholderTarget(t) {
  if (!t) return true;
  if (/^(\.{2,}|…+|x{3,}|X{3,}|\?{2,})$/i.test(t)) return true;
  if (/[<>{}]/.test(t)) return true;
  if (!/[0-9A-Za-z\u4e00-\u9fff]/.test(t)) return true;
  return false;
}

/** [[target|alias]] / [[target#heading]] -> target（去 .md、去 #、去首尾空白） */
function linkTargetsOf(text) {
  const out = [];
  if (!text) return out;
  // 上限 200 且不许跨行：一个没闭合的 [[ 不能把后面几十行的内容吞成一条目标
  const re = /!?\[\[(?!\[\[|\]\])([^\]\n]{1,200})\]\]/g;
  let m = re.exec(text);
  while (m) {
    const at = m.index;
    const raw = m[1].split('|')[0].split('#')[0].trim();
    if (raw && !isPlaceholderTarget(raw) && !isInCodeSpan(text, at, m[0].length)) {
      out.push(raw.replace(/\.md$/i, ''));
    }
    m = re.exec(text);
  }
  return out;
}

function titleOf(path, text) {
  const h1 = /^\s{0,3}#\s+(.+)$/m.exec(bodyOf(text));
  if (h1) return h1[1].trim().slice(0, 120);
  const base = path.split(/[\\/]/).pop() || path;
  return base.replace(/\.md$/i, '');
}

function isoSplit(relPath) {
  const parts = relPath.split(/[\\/]/);
  if (parts.length <= 1) return '根目录';
  if (parts.length === 2) return parts[0];
  return parts[0] + ' / ' + parts[1];
}

// ---------------------------------------------------------------- collect

function collectNote(relPath, stat, text, opts) {
  const o = opts || ACTIVE_SETTINGS;
  const fm = parseFrontmatter(text);
  if (text && excludedByFrontmatter(fm, o)) return null;
  const body = bodyOf(text);
  const wordsRaw = countWords(body);
  const words = Math.min(wordsRaw, o.maxWordsPerNote || MAX_WORDS_PER_NOTE);
  const createdMs =
    (parseDateStr(fm.created) || parseDateStr(fm.date) || parseDateStr(fm.created_at) || dateFromPath(relPath) || stat.birthtimeMs || stat.ctimeMs || stat.mtimeMs || Date.now()).valueOf();
  const mtimeMs = stat.mtimeMs || createdMs;
  return {
    path: relPath,
    title: titleOf(relPath, text),
    words,
    wordsRaw,
    cjk: (body.match(CJK_RE) || []).length,
    links: countLinks(body),
    linkTargets: linkTargetsOf(body),
    bytes: stat.size || 0,
    createdMs,
    mtimeMs,
    tags: Array.isArray(fm.tags) ? fm.tags : fm.tags ? String(fm.tags).split(/[,\s]+/).filter(Boolean) : [],
    folder: isoSplit(relPath),
  };
}

/** Fold a note list into { 'YYYY-MM-DD': {words, notes, links, revisions} } */
function buildDaily(notes) {
  const daily = Object.create(null);
  function slot(key) {
    let d = daily[key];
    if (!d) {
      d = daily[key] = { words: 0, notes: 0, links: 0, revisions: 0 };
    }
    return d;
  }
  for (const n of notes) {
    if (!n || !n.words) continue;
    const ck = dayKeyOf(n.createdMs);
    const s1 = slot(ck);
    s1.words += n.words;
    s1.notes += 1;
    s1.links += n.links || 0;
    const mk = dayKeyOf(n.mtimeMs);
    if (mk !== ck) slot(mk).revisions += 1;
  }
  const keep = ACTIVE_SETTINGS.retentionDays;
  if (keep > 0) {
    const cutoff = Date.now() - keep * 86400000;
    for (const key of Object.keys(daily)) {
      const t = Date.parse(key + 'T00:00:00');
      if (isFinite(t) && t < cutoff) delete daily[key];
    }
  }
  return daily;
}

function scoreOf(d) {
  if (!d) return 0;
  const w = ACTIVE_SETTINGS.weights;
  const raw = (d.words || 0) / (w.wordsPerPoint || 200) + (d.notes || 0) * w.note + (d.links || 0) * w.link + (d.revisions || 0) * w.revision;
  return Math.min(ACTIVE_SETTINGS.scoreCap || SCORE_CAP, Math.round(raw));
}

function dayEntry(key, d) {
  const e = {
    key,
    words: d ? d.words : 0,
    notes: d ? d.notes : 0,
    links: d ? d.links : 0,
    revisions: d ? d.revisions : 0,
    score: scoreOf(d),
  };
  // focusSec 只在有值时才发：range=all 是 400 天，每天都多一个键就是白涨 8K
  if (d && d.focusSec) {
    e.focusSec = d.focusSec;
    e.timeQuality = d.timeQuality || 'estimated';
  }
  return e;
}

function rangeWindow(rangeId, daily, nowMs) {
  const base = startOfDay(new Date(typeof nowMs === 'number' && isFinite(nowMs) ? nowMs : Date.now()));
  const keys = Object.keys(daily).filter((k) => parseKey(k)).sort();
  if (rangeId === 'all') {
    if (!keys.length) return [dayEntry(dayKeyOf(base.getTime()), null)];
    const earliest = startOfDay(parseKey(keys[0]));
    // 回溯天花板：库越老 payload 越大，超过 MAX_DAYS_ALL 天就只取最近这么多天
    const floor = new Date(base.getTime());
    floor.setDate(floor.getDate() - (MAX_DAYS_ALL - 1));
    const from = earliest.getTime() > floor.getTime() ? earliest : floor;
    const out = [];
    const cur = new Date(from.getTime());
    // 按日历推进（setDate +1）而不是加 86400000：跨夏令时的那两天不会跳天或重天
    while (cur.getTime() <= base.getTime()) {
      const k = dayKeyOf(cur.getTime());
      out.push(dayEntry(k, daily[k]));
      cur.setDate(cur.getDate() + 1);
    }
    return out;
  }
  const days = Number(rangeId) || 90;
  const out = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(base.getTime());
    d.setDate(d.getDate() - i);
    const k = dayKeyOf(d.getTime());
    out.push(dayEntry(k, daily[k]));
  }
  return out;
}

function summarize(days) {
  let words = 0;
  let notes = 0;
  let links = 0;
  let revisions = 0;
  let active = 0;
  let best = -1;
  let bestKey = null;
  let score = 0;
  let focus = 0;
  let measured = 0;
  for (const d of days) {
    words += d.words;
    notes += d.notes;
    links += d.links;
    revisions += d.revisions || 0;
    score += d.score;
    focus += d.focusSec || 0;
    if (d.timeQuality === 'measured') measured += 1;
    if (d.score > 0) active += 1;
    if (d.score > best) {
      best = d.score;
      bestKey = d.key;
    }
  }
  return {
    words,
    notes,
    links,
    revisions,
    active,
    days: days.length,
    best: best < 0 ? 0 : best,
    bestKey: bestKey || (days.length ? days[days.length - 1].key : null),
    score: days.length ? Math.round(score / days.length) : 0,
    total: score,
    focusSec: focus,
    measuredDays: measured,
  };
}

/** Consecutive days with a non-zero score, ending today or yesterday. */
function streaks(daily, nowMs) {
  const now = startOfDay(new Date(nowMs || Date.now()));
  let cur = 0;
  let cursor = now.getTime();
  if (!scoreOf(daily[dayKeyOf(cursor)])) cursor -= 86400000;
  while (scoreOf(daily[dayKeyOf(cursor)])) {
    cur += 1;
    cursor -= 86400000;
  }
  let best = 0;
  let run = 0;
  let bestKey = null;
  const keys = Object.keys(daily).filter((k) => parseKey(k)).sort();
  let prev = null;
  for (const k of keys) {
    if (!scoreOf(daily[k])) continue;
    const t = parseKey(k).getTime();
    // 用「日期差」而不是「毫秒差 === 86400000」：夏令时/跨时区会出现 23/25 小时的日间隔
    run = prev !== null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1;
    if (run > best) {
      best = run;
      bestKey = k;
    }
    prev = t;
  }
  return { current: cur, best, bestKey };
}

function mondayOf(ms) {
  const d = startOfDay(new Date(ms));
  const wd = (d.getDay() + 6) % 7;
  return new Date(d.getTime() - wd * 86400000);
}

function weekSpan(daily, fromMs) {
  let words = 0;
  let notes = 0;
  let links = 0;
  let revisions = 0;
  let active = 0;
  for (let i = 0; i < 7; i += 1) {
    const k = dayKeyOf(fromMs + i * 86400000);
    const d = daily[k];
    if (!d) continue;
    words += d.words;
    notes += d.notes;
    links += d.links;
    revisions += d.revisions || 0;
    if (scoreOf(d) > 0) active += 1;
  }
  return { words, notes, links, revisions, active };
}

function weekCompare(daily, nowMs) {
  const now = nowMs || Date.now();
  const monday = mondayOf(now);
  const prev = new Date(monday.getTime() - 7 * 86400000);
  const cur = weekSpan(daily, monday.getTime());
  const last = weekSpan(daily, prev.getTime());
  const delta = (a, b) => {
    if (!b) return a > 0 ? 100 : 0;
    return Math.round(((a - b) / b) * 100);
  };
  return {
    label: dayKeyShort(monday.getTime()) + '–' + dayKeyShort(monday.getTime() + 6 * 86400000),
    now: cur,
    prev: last,
    deltaWords: delta(cur.words, last.words),
    deltaActive: delta(cur.active, last.active),
  };
}

function dayKeyShort(ms) {
  const d = new Date(ms);
  return d.getMonth() + 1 + '/' + d.getDate();
}

/** True when the vault looks like a bulk import: few active days, one dominant day. */
function bulkImportSuspect(daily) {
  const keys = Object.keys(daily).filter((k) => (daily[k].words || 0) > 0);
  if (keys.length === 0) return null;
  if (keys.length > 6) return null;
  let total = 0;
  let topKey = null;
  let topWords = 0;
  for (const k of keys) {
    const w = daily[k].words;
    total += w;
    if (w > topWords) {
      topWords = w;
      topKey = k;
    }
  }
  if (!total || topWords / total < 0.8) return null;
  const t = parseKey(topKey);
  if (!t) return null;
  if (Date.now() - t.getTime() > 7 * 86400000) return null;
  return { day: topKey, share: Math.round((topWords / total) * 100) };
}

function nearestActiveDay(daily, nowMs) {
  const now = startOfDay(new Date(nowMs || Date.now()));
  const keys = Object.keys(daily).filter((k) => scoreOf(daily[k]) > 0).sort();
  if (!keys.length) return null;
  let best = null;
  for (const k of keys) {
    const t = parseKey(k);
    if (!t) continue;
    const daysAgo = Math.round((now.getTime() - t.getTime()) / 86400000);
    if (daysAgo < 0) continue;
    if (!best || daysAgo < best.daysAgo) best = { key: k, daysAgo };
  }
  return best;
}

/** Smallest preset window that still contains the most recent active day. */
function pickRangeFor(daily, nowMs) {
  const near = nearestActiveDay(daily, nowMs);
  if (!near) return { id: '90', reason: 'no-active-day' };
  for (const id of ['7', '30', '90', '365']) {
    if (near.daysAgo < Number(id)) return { id, reason: 'nearest ' + near.daysAgo + 'd' };
  }
  return { id: 'all', reason: 'nearest ' + near.daysAgo + 'd' };
}

// ---------------------------------------------------------------- views
// 多视图纯函数：全部只吃 notes / daily，不碰 fs，便于单测与复用。

const HEALTH_MIN_WORDS = 30;
// 四因子体检的阈值：800 词算「写够了」，30 天内动过算新鲜，超过一年按最旧算
const HEALTH_TARGET_WORDS = 800;
const HEALTH_FRESH_DAYS = 30;
const HEALTH_DECAY_DAYS = 365;
const HEALTH_LIST_LIMIT = 12;   // 洞察页「最该补的」最多列几条

/** 24 小时分布：笔记按创建时刻落格（0–23）。 */
/**
 * 写作时段分布，24 格。
 * 默认按「最后编辑时间」统计：多数库的创建时间来自 frontmatter 日期或文件名日期，只有日期没有时刻，
 * 会全部落到 00:00，直方图失去意义。需要创建时间时显式传 { source: 'created' }。
 */
function hourHist(notes, opts) {
  const key = (opts && opts.source) === 'created' ? 'createdMs' : 'mtimeMs';
  const hours = [];
  for (let h = 0; h < 24; h += 1) hours.push({ hour: h, words: 0, notes: 0 });
  for (const n of notes) {
    if (!n || !n.words) continue;
    const ms = n[key] || n.createdMs;
    if (!ms) continue;
    const h = new Date(ms).getHours();
    const slot = hours[h];
    if (!slot) continue;
    slot.words += n.words;
    slot.notes += 1;
  }
  return hours;
}

/**
 * 7×24 时段网格：把每篇笔记的改动时间落到「周几 × 小时」的格子里。
 * 周一为 0。返回 7 行 × 24 列，行内按小时递增。
 */
function hourGrid(notes, opts) {
  const o = opts || {};
  const key = o.source === 'created' ? 'createdMs' : 'mtimeMs';
  const rows = [];
  for (let d = 0; d < 7; d += 1) {
    const cells = [];
    for (let h = 0; h < 24; h += 1) cells.push({ dow: d, hour: h, words: 0, notes: 0 });
    rows.push({ dow: d, cells, words: 0, notes: 0 });
  }
  for (const n of notes || []) {
    if (!n || !n.words) continue;
    const ms = n[key] || n.createdMs;
    if (!ms) continue;
    const dt = new Date(ms);
    const d = (dt.getDay() + 6) % 7;
    const h = dt.getHours();
    const row = rows[d];
    if (!row) continue;
    const slot = row.cells[h];
    if (!slot) continue;
    slot.words += n.words;
    slot.notes += 1;
    row.words += n.words;
    row.notes += 1;
  }
  let total = 0;
  let peak = null;
  for (const row of rows) {
    for (const c of row.cells) {
      total += c.words;
      if (!peak || c.words > peak.words) peak = { dow: c.dow, hour: c.hour, words: c.words };
    }
  }
  return { rows, total, peak: peak && peak.words > 0 ? peak : null };
}

function normTag(t) {
  return String(t == null ? '' : t).trim().replace(/^#/, '').toLowerCase();
}

/** 标签频次排行（同一篇里重复标签只算一次）。 */
function tagTop(notes, limit) {
  const map = new Map();
  for (const n of notes) {
    const seen = new Set();
    for (const raw of n.tags || []) {
      const t = normTag(raw);
      if (!t || seen.has(t)) continue;
      seen.add(t);
      const cur = map.get(t) || { tag: t, count: 0, words: 0 };
      cur.count += 1;
      cur.words += n.words || 0;
      map.set(t, cur);
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, Math.max(1, Number(limit) || 12));
}

/** 某标签下的笔记，按词数降序。标签比较走 normTag，和 tagTop 同口径。 */
function notesByTag(notes, tag, limit) {
  const want = normTag(tag);
  if (!want) return [];
  const lim = Math.max(1, Math.min(200, Number(limit) || 40));
  const out = [];
  for (const n of notes || []) {
    let hit = false;
    for (const raw of n.tags || []) {
      if (normTag(raw) === want) { hit = true; break; }
    }
    if (!hit) continue;
    out.push({ title: n.title, path: n.path, folder: n.folder, words: n.words || 0, at: n.mtimeMs || 0 });
  }
  out.sort((a, b) => b.words - a.words || b.at - a.at);
  return out.slice(0, lim);
}

/** 共现标签对：同一篇里一起出现的两个标签。 */
function tagPairs(notes, limit) {
  const map = new Map();
  // 每篇都要归一一次标签，而标签名在不同笔记里大量重复，这里缓存一下省掉重复的正则开销
  const memo = new Map();
  for (const n of notes) {
    const raw = n.tags || [];
    if (raw.length < 2) continue;
    const uniq = new Set();
    for (const t of raw) {
      let v = memo.get(t);
      if (v === undefined) {
        v = normTag(t);
        memo.set(t, v);
      }
      if (v) uniq.add(v);
    }
    if (uniq.size < 2) continue;
    const tags = Array.from(uniq).sort();
    for (let i = 0; i < tags.length; i += 1) {
      for (let j = i + 1; j < tags.length; j += 1) {
        const key = tags[i] + '\u0000' + tags[j];
        map.set(key, (map.get(key) || 0) + 1);
      }
    }
  }
  return Array.from(map.entries())
    .map(([key, count]) => {
      const parts = key.split('\u0000');
      return { a: parts[0], b: parts[1], count };
    })
    .sort((x, y) => y.count - x.count || (x.a + x.b).localeCompare(y.a + y.b))
    .slice(0, Math.max(1, Number(limit) || 8));
}

/** 标题归一：去序号前缀、去分隔符与标点、压成小写，用于查同题。 */
function normTitle(t) {
  return String(t == null ? '' : t)
    .replace(/^\s*\d+\s*[.、)\]]\s*/, '')
    .replace(/[\s\-_·:：,，。.、!！?？'"“”‘’()（）[\]【】《》<>/\\|]+/g, '')
    .toLowerCase()
    .slice(0, 60);
}

function bigramsOf(s) {
  const out = new Set();
  if (!s) return out;
  for (let i = 0; i < s.length - 1; i += 1) out.add(s.slice(i, i + 2));
  if (s.length === 1) out.add(s);
  return out;
}

/** 相似标题：bigram 重合度 ≥ 阈值，用于「同一个主题写了两遍」。 */
function similarNotes(notes, opts) {
  const o = opts || {};
  const minWords = Number(o.minWords) || HEALTH_MIN_WORDS;
  const limit = Number(o.limit) || 8;
  const threshold = typeof o.threshold === 'number' ? o.threshold : 0.5;
  const cap = Number(o.cap) || 600;
  const items = [];
  for (const n of notes) {
    if (!n || (n.words || 0) < minWords) continue;
    const key = normTitle(n.title);
    if (key.length < 2) continue;
    items.push({ title: n.title, path: n.path, key, grams: bigramsOf(key) });
    if (items.length >= cap) break;
  }
  // 倒排表：bigram -> 条目下标。只跟「至少共享一个 bigram」的条目比较，
  // 分数公式与原实现完全一致（交集 / 较短标题的 bigram 数），
  // 但避开了 n²/2 次全对比较（600 条时省下约 70ms 的主线程时间）。
  const postings = new Map();
  for (let i = 0; i < items.length; i += 1) {
    for (const g of items[i].grams) {
      let arr = postings.get(g);
      if (!arr) {
        arr = [];
        postings.set(g, arr);
      }
      arr.push(i);
    }
  }
  const pairs = [];
  for (let i = 0; i < items.length; i += 1) {
    const A = items[i].grams;
    if (!A.size) continue;
    const inter = new Map();
    for (const g of A) {
      const arr = postings.get(g);
      if (!arr) continue;
      for (let k = 0; k < arr.length; k += 1) {
        const j = arr[k];
        if (j <= i) continue;
        inter.set(j, (inter.get(j) || 0) + 1);
      }
    }
    for (const [j, hit] of inter) {
      const B = items[j].grams;
      const denom = Math.min(A.size, B.size);
      if (!denom) continue;
      const score = hit / denom;
      if (score >= threshold) {
        pairs.push({
          a: items[i].title,
          b: items[j].title,
          pathA: items[i].path,
          pathB: items[j].path,
          score: Math.round(score * 100),
        });
      }
    }
  }
  pairs.sort((x, y) => y.score - x.score);
  return pairs.slice(0, Math.max(1, limit));
}

/**
 * 单篇体检。
 * 不传 opts 时是旧的三因子算式（字数/出链/标签），保留给已有调用与测试；
 * 传了 opts.nowMs 时升级成四因子 + A/B/C/D 分级：
 *   字数 40 / 出链 20 / 入链 20 / 新鲜度 20，每项各自封顶，不会互相顶掉。
 * 旧算式的问题是把三项直接相加再 min(100)，800 词 + 10 链就到顶，
 * 标签那 20 分实际白给；四因子版本里每一项都真的能拉低分数。
 */
function noteHealth(n, opts) {
  const words = (n && n.words) || 0;
  const links = (n && n.links) || 0;
  const tags = (n && n.tags ? n.tags.filter(Boolean).length : 0);
  const issues = [];
  if (words < HEALTH_MIN_WORDS) issues.push('too-short');
  else if (words > 3000) issues.push('too-long');
  if (!links) issues.push('no-link');
  if (!tags) issues.push('no-tag');
  const o = opts || null;
  if (!o || o.nowMs == null) {
    const score = Math.min(
      100,
      Math.round(Math.min(words, 800) / 8 + Math.min(links, 10) * 4 + Math.min(tags, 4) * 5),
    );
    return { score, issues, words, links, tags };
  }
  const inn = Math.max(0, Number(o.inlinks) || 0);
  const now = o.nowMs;
  const freshDays = HEALTH_FRESH_DAYS;
  const decayDays = HEALTH_DECAY_DAYS;
  const mtime = (n && n.mtimeMs) || 0;
  const age = mtime ? Math.max(0, Math.floor((now - mtime) / 86400000)) : decayDays;
  let fresh = 0;
  if (age <= freshDays) fresh = 1;
  else if (age < decayDays) fresh = 1 - (age - freshDays) / (decayDays - freshDays);
  const score = Math.max(0, Math.min(100, Math.round(
    Math.min(1, words / HEALTH_TARGET_WORDS) * 40
    + Math.min(1, links / 8) * 20
    + Math.min(1, inn / 5) * 20
    + Math.max(0, Math.min(1, fresh)) * 20,
  )));
  let grade = 'D';
  if (score >= 80) grade = 'A';
  else if (score >= 60) grade = 'B';
  else if (score >= 40) grade = 'C';
  return { score, grade, issues, words, links, tags, inlinks: inn, age };
}

/** 近 n 周（含本周）逐周汇总，周一起算。 */
function weekBands(daily, nowMs, weeks) {
  const n = Math.max(1, Math.min(52, Number(weeks) || 12));
  const monday = mondayOf(nowMs == null ? Date.now() : nowMs).getTime();
  const out = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const from = monday - i * 7 * 86400000;
    const s = weekSpan(daily, from);
    out.push({
      from: dayKeyOf(from),
      label: dayKeyShort(from),
      words: s.words,
      notes: s.notes,
      links: s.links,
      revisions: s.revisions,
      active: s.active,
    });
  }
  return out;
}

/** 某年逐月汇总；score 为活跃日均分。 */
function monthly(daily, year) {
  const y = Number(year) || new Date().getFullYear();
  const out = [];
  for (let m = 1; m <= 12; m += 1) out.push({ month: m, label: m + ' 月', words: 0, notes: 0, active: 0, total: 0, score: 0 });
  const prefix = String(y) + '-';
  for (const k of Object.keys(daily)) {
    if (k.slice(0, 5) !== prefix) continue;
    const m = Number(k.slice(5, 7));
    const slot = out[m - 1];
    if (!slot) continue;
    const d = daily[k];
    slot.words += d.words || 0;
    slot.notes += d.notes || 0;
    const sc = scoreOf(d);
    slot.total += sc;
    if (sc > 0) slot.active += 1;
  }
  for (const s of out) s.score = s.active ? Math.round(s.total / s.active) : 0;
  return { year: y, months: out, words: out.reduce((a, b) => a + b.words, 0), notes: out.reduce((a, b) => a + b.notes, 0) };
}

/** 月相日历：6×7 格，周一起，空格用前后月补满。 */
function moonCells(daily, year, month) {
  const now = new Date();
  const y = Number(year) || now.getFullYear();
  const m = Math.max(1, Math.min(12, Number(month) || now.getMonth() + 1));
  const first = new Date(y, m - 1, 1);
  const lead = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(y, m, 0).getDate();
  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    const ms = first.getTime() + (i - lead) * 86400000;
    const d = new Date(ms);
    const key = dayKeyOf(ms);
    const inMonth = d.getMonth() === m - 1;
    const e = inMonth ? daily[key] : null;
    cells.push({
      key,
      day: d.getDate(),
      inMonth,
      score: inMonth ? scoreOf(e) : 0,
      words: e ? e.words || 0 : 0,
      notes: e ? e.notes || 0 : 0,
    });
  }
  return { year: y, month: m, label: y + ' 年 ' + m + ' 月', lead, days: daysInMonth, cells };
}

/**
 * 稀疏月相：只带有数据的日子，客户端按 lead + day - 1 复原 42 格。
 * 12 个月从 38630 B 降到 1 万以内，是 payload 最大的一块浪费。
 */
function moonSparse(daily, year, month) {
  const full = moonCells(daily, year, month);
  const cells = [];
  for (const c of full.cells) {
    if (!c.inMonth) continue;
    if (!c.words && !c.notes && !c.score) continue;
    cells.push({ day: c.day, score: c.score, words: c.words, notes: c.notes });
  }
  return { year: full.year, month: full.month, label: full.label, lead: full.lead, days: full.days, cells };
}

/**
 * 单月月相：offset 是相对当前月的偏移（0=本月，-1=上月）。
 * 客户端一次只看一个月，42 格带真实月相形状。
 */
function moonMonthAt(daily, offset, nowMs) {
  const off = Math.max(-240, Math.min(240, Math.round(Number(offset) || 0)));
  const now = new Date(nowMs == null ? Date.now() : nowMs);
  const first = new Date(now.getFullYear(), now.getMonth() + off, 1);
  const out = moonCells(daily, first.getFullYear(), first.getMonth() + 1);
  out.offset = off;
  // 亮度分母：本月最猛那天。月内没有产出时退回 120，别让所有格子都成满月。
  let cap = 0;
  for (const c of out.cells) { if (c.inMonth && c.score > cap) cap = c.score; }
  // 没有产出时才退回固定分母；有产出就以月内最猛那天为满月
  out.cap = cap > 0 ? cap : 120;
  return out;
}

/** 稀疏月相多个月（与 moonMonths 同序）。 */
function moonMonthsSparse(daily, nowMs, count) {
  const n = Math.max(1, Math.min(24, Number(count) || 12));
  const now = new Date(nowMs == null ? Date.now() : nowMs);
  const out = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const first = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(moonSparse(daily, first.getFullYear(), first.getMonth() + 1));
  }
  return out;
}

/** 多月月相：按时间正序返回最近 count 个月（末项＝当月）。 */
function moonMonths(daily, nowMs, count) {
  const n = Math.max(1, Math.min(24, Number(count) || 12));
  const now = new Date(nowMs == null ? Date.now() : nowMs);
  const out = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const first = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(moonCells(daily, first.getFullYear(), first.getMonth() + 1));
  }
  return out;
}

/**
 * 从正文里取一句话当引文：剥掉 frontmatter / 代码块 / 标题记号 / 引用 / 列表符 / 图片。
 */
function echoLead(text, max) {
  const lim = Math.max(16, Number(max) || 56);
  let t = typeof text === 'string' ? text : '';
  t = bodyOf(t);
  t = t.replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s{0,3}#{1,6}\s*/gm, '')
    .replace(/^\s{0,3}>+\s?/gm, '')
    .replace(/^\s{0,3}[-*+]\s+/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/==([^=]+)==/g, '$1')
    .replace(/(^|\s)[*_]([^*_\s][^*_]*)[*_](?=\s|$)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
  if (t.length <= lim) return t;
  return t.slice(0, lim).replace(/[，、,;；\s]+$/, '') + '…';
}

/**
 * 时间回声：去年 / 上个月 / 三年前的这个时候，你写过什么。
 * 只在 ±5 天窗口里找最近的有记录日；找不到就跳过这一档，不硬凑。
 */
function echoPicks(notes, nowMs, limit) {
  const now = startOfDay(new Date(nowMs == null ? Date.now() : nowMs));
  const specs = [
    { id: 'm1', label: '上个月这个时候', months: 1 },
    { id: 'y1', label: '去年这个时候', years: 1 },
    { id: 'y3', label: '三年前这个时候', years: 3 },
  ];
  const byDay = new Map();
  for (const n of notes || []) {
    if (!n || !n.mtimeMs) continue;
    const k = dayKeyOf(n.mtimeMs);
    if (!byDay.has(k)) byDay.set(k, []);
    byDay.get(k).push(n);
  }
  const dayKeys = Array.from(byDay.keys()).sort();
  const used = new Set();
  const out = [];
  const cap = Number(limit) > 0 ? Number(limit) : 3;
  for (const sp of specs) {
    if (out.length >= cap) break;
    const d = new Date(now.getTime());
    if (sp.months) d.setMonth(d.getMonth() - sp.months);
    if (sp.years) d.setFullYear(d.getFullYear() - sp.years);
    const target = startOfDay(d).getTime();
    let bestKey = '';
    let bestDiff = 6;
    for (const k of dayKeys) {
      const diff = Math.abs(Math.round((startOfDay(parseKey(k)).getTime() - target) / 86400000));
      if (diff < bestDiff) { bestDiff = diff; bestKey = k; }
    }
    if (!bestKey) continue;
    const list = byDay.get(bestKey).slice().sort((a, b) => (b.words || 0) - (a.words || 0));
    let pick = list.find((n) => !used.has(n.path) && (n.words || 0) >= 20);
    if (!pick) pick = list.find((n) => !used.has(n.path));
    if (!pick) continue;
    used.add(pick.path);
    out.push({
      id: sp.id,
      label: sp.label,
      key: bestKey,
      offsetDays: bestDiff,
      path: pick.path,
      title: pick.title || '',
      folder: pick.folder || '',
      words: pick.words || 0,
      lead: echoLead(typeof pick.body === 'string' ? pick.body : '', 60),
    });
  }
  return out;
}

/**
 * 今日回顾：从「够长且 30 天没动过」的池子里按日期取一篇。
 * 同一天内稳定（刷新不跳），隔天换一篇。池子空则返回 null。
 */
/** 最近写过的几篇：按 mtime 倒序，给「今日一卡」在没有旧账可翻时兜底。 */
function recentNotes(notes, limit) {
  const n = Math.max(1, Number(limit) || 20);
  return (notes || [])
    .filter((x) => x && x.mtimeMs)
    .sort((a, b) => b.mtimeMs - a.mtimeMs)
    .slice(0, n)
    .map((x) => ({ path: x.path, title: x.title || x.path, words: x.words || 0, mtimeMs: x.mtimeMs }));
}

/**
 * 上周 vs 前一周的词数环比。注意这里说的「上周」是完整的上一个自然周，
 * 不是「最近七天」——今天页要看的是「上一个收工了的周」，跟本周比没意义。
 */
function weekWordsRecap(daily, nowMs) {
  const now = nowMs == null ? Date.now() : nowMs;
  const lastStart = mondayOf(now).getTime() - 7 * 86400000;
  const cur = weekSpan(daily, lastStart);
  const prev = weekSpan(daily, lastStart - 7 * 86400000);
  const last = cur.words || 0;
  const before2 = prev.words || 0;
  const pct = before2 > 0 ? Math.round(((last - before2) / before2) * 100) : (last > 0 ? 100 : 0);
  return {
    last,
    before: before2,
    pct,
    label: dayKeyShort(lastStart) + '–' + dayKeyShort(lastStart + 6 * 86400000),
    hasData: last > 0 || before2 > 0,
  };
}

function pickReview(notes, nowMs, opts) {
  const o = opts || {};
  const minWords = Number(o.minWords) || 50;
  const minIdleDays = Number(o.minIdleDays) || 30;
  const now = nowMs == null ? Date.now() : nowMs;
  const cutoff = now - minIdleDays * 86400000;
  const pool = (notes || [])
    .filter((n) => n && n.words >= minWords && n.mtimeMs && n.mtimeMs <= cutoff && !n.tooBig)
    .sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  if (!pool.length) return null;
  const key = dayKeyOf(now);
  let h = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const pick = pool[Math.abs(h) % pool.length];
  const body = typeof pick.body === 'string' ? pick.body : '';
  const lead = echoLead(body, 160);
  return {
    key,
    title: pick.title,
    path: pick.path,
    folder: pick.folder,
    words: pick.words || 0,
    tags: pick.tags || [],
    daysAgo: Math.max(0, Math.round((now - pick.mtimeMs) / 86400000)),
    pool: pool.length,
    lead: lead + (body.length > 160 ? '…' : ''),
  };
}

/**
 * 写作节律：把笔记的修改时间按 gapMin 分钟聚成「写作段」。
 * 只有 mtime 可用，所以这是「按改动时间推断的段」，不是真实编辑会话。
 */
function rhythm(notes, nowMs, opts) {
  const o = opts || {};
  const gapMs = Math.max(5, Number(o.gapMin) || 45) * 60000;
  const windowDays = Math.max(7, Math.min(180, Number(o.days) || 30));
  const now = nowMs == null ? Date.now() : nowMs;
  const endDay = startOfDay(new Date(now));
  const from = endDay.getTime() - (windowDays - 1) * 86400000;
  const list = (notes || [])
    .filter((n) => n && n.words && n.mtimeMs && n.mtimeMs >= from)
    .sort((a, b) => a.mtimeMs - b.mtimeMs);
  const perDay = new Map();
  let cur = null;
  for (const n of list) {
    const k = dayKeyOf(n.mtimeMs);
    if (cur && cur.key === k && n.mtimeMs - cur.last <= gapMs) {
      cur.last = n.mtimeMs;
      cur.notes += 1;
      cur.words += n.words;
      continue;
    }
    cur = { key: k, start: n.mtimeMs, last: n.mtimeMs, notes: 1, words: n.words };
    if (!perDay.has(k)) perDay.set(k, []);
    perDay.get(k).push(cur);
  }
  const days = [];
  let totalSessions = 0;
  let totalMinutes = 0;
  let deepDays = 0;
  let best = null;
  for (let i = 0; i < windowDays; i += 1) {
    const k = dayKeyOf(from + i * 86400000);
    const segs = perDay.get(k) || [];
    let minutes = 0;
    let words = 0;
    for (const s of segs) {
      // 单篇会话没有跨度（start === last），按 1 分钟计 —— 与 Obsidian 端 sessionSeconds 同口径。
      minutes += Math.max(1, Math.round((s.last - s.start) / 60000));
      words += s.words;
    }
    const sessions = segs.length;
    totalSessions += sessions;
    totalMinutes += minutes;
    const deep = sessions >= 2 && minutes >= 45;
    if (deep) deepDays += 1;
    if (!best || minutes > best.minutes) best = { key: k, minutes, sessions };
    days.push({ key: k, sessions, minutes, words });
  }
  const activeDays = days.filter((d) => d.sessions > 0).length;
  return {
    windowDays,
    gapMin: Math.round(gapMs / 60000),
    days,
    activeDays,
    totalSessions,
    totalMinutes,
    deepDays,
    avgSessions: activeDays ? Math.round((totalSessions / activeDays) * 10) / 10 : 0,
    avgMinutes: activeDays ? Math.round(totalMinutes / activeDays) : 0,
    best: best && best.minutes > 0 ? best : null,
  };
}

/** 惦记：够长、但很久没动的笔记（按最久未动排序）。 */
function lanes(notes, nowMs, opts) {
  const o = opts || {};
  const minWords = Number(o.minWords) || 50;
  const staleDays = Number(o.staleDays) || 90;
  const limit = Number(o.limit) || 8;
  const now = nowMs == null ? Date.now() : nowMs;
  const all = [];
  for (const n of notes) {
    if (!n || (n.words || 0) < minWords) continue;
    const at = n.mtimeMs || n.createdMs || now;
    const daysAgo = Math.floor((now - at) / 86400000);
    all.push({ title: n.title, path: n.path, words: n.words, folder: n.folder, at, daysAgo });
  }
  // 优先给「真的搁置了很久」的笔记；年轻库里一条都不满足时退回「最久没动过的长笔记」，
  // 用 stale 布尔把两种情况交给 UI 区分，不伪造数据。
  const stale = all.filter((x) => x.daysAgo >= staleDays);
  const pool = stale.length ? stale : all;
  pool.sort((a, b) => b.daysAgo - a.daysAgo || b.words - a.words);
  // 同一目录最多取 2 条：整库批量导入的库，最久未动的常常是同一批逐字稿，
  // 不做约束就会出现「8 条全部来自同一目录、词数天数完全一样」的假列表感。
  const perFolder = new Map();
  const picked = [];
  for (const x of pool) {
    const key = x.folder || '';
    const used = perFolder.get(key) || 0;
    if (used >= 2) continue;
    perFolder.set(key, used + 1);
    picked.push(x);
    if (picked.length >= Math.max(1, limit)) break;
  }
  return picked.map((x) => Object.assign({}, x, { stale: x.daysAgo >= staleDays }));
}

/** 今天：当日新建列表 + 当日指标 + 今日被改的旧笔记 + 昨天/近七天的参照。 */
/**
 * 今日一卡：先挑「该翻的旧账」，挑完了退到最近写过的一篇。
 * skip 是今天已经放下的路径集合（跨天自动作废）。
 */
/** 摘要开头常常就是笔记标题本身，重复一遍没意义，掐掉再截断。 */
function trimTitleLead(lead, title, max) {
  let t = String(lead || '').trim();
  const ti = String(title || '').trim();
  if (ti && t.indexOf(ti) === 0) t = t.slice(ti.length).replace(/^[\s·\-—:：|]+/, '');
  return clipLead(t, max);
}

/** 卡片摘要：按字符截断，中文按 1 个字算，末尾补省略号。 */
function clipLead(text, max) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  const n = Math.max(10, Number(max) || 60);
  if (t.length <= n) return t;
  return t.slice(0, n).replace(/[，、；：\s]+$/, '') + '…';
}

function todayCard(notes, nowMs, skip) {
  const now = nowMs == null ? Date.now() : nowMs;
  const skipped = skip || Object.create(null);
  const cand = pickReview(notes, now, { minWords: 50, minIdleDays: 30 });
  if (cand && !skipped[cand.path]) {
    return {
      kind: 'review',
      path: cand.path,
      title: cand.title,
      why: '这篇你已经 ' + cand.daysAgo + ' 天没打开了',
      meta: dayKeyOf(now - cand.daysAgo * 86400000) + ' 写的 · ' + cand.words + ' 词',
      words: cand.words,
      daysAgo: cand.daysAgo,
      lead: trimTitleLead(cand.lead, cand.title, 60),
    };
  }
  const recents = recentNotes(notes, 40).filter((r) => !skipped[r.path]);
  if (!recents.length) {
    const any = (notes || []).length > 0;
    return {
      kind: any ? 'done' : 'empty',
      path: '',
      title: any ? '今天挑完了' : '这个库还是空的',
      why: any ? '放下的都记住了，明天再给你看。' : '写下第一篇，明天这里就有东西可说了。',
      meta: '',
      words: 0,
      daysAgo: 0,
      lead: '',
    };
  }
  const fresh = recents[0];
  const freshNote = (notes || []).find((n) => n && n.path === fresh.path);
  const freshLead = freshNote && typeof freshNote.body === 'string'
    ? trimTitleLead(echoLead(freshNote.body, 160), fresh.title, 60)
    : '';
  const agoD = Math.max(0, Math.round((startOfDay(new Date(now)).getTime() - startOfDay(new Date(fresh.mtimeMs)).getTime()) / 86400000));
  const whenTxt = agoD === 0 ? '今天写的' : (agoD === 1 ? '昨天写的' : agoD + ' 天前写的');
  return {
    kind: 'recent',
    path: fresh.path,
    title: fresh.title,
    why: '没有该翻的旧账 · 最近在写这篇',
    meta: whenTxt + ' · ' + fresh.words + ' 词',
    words: fresh.words,
    daysAgo: agoD,
    lead: freshLead,
  };
}

function todayView(notes, daily, nowMs) {
  const now = nowMs == null ? Date.now() : nowMs;
  const key = dayKeyOf(now);
  const items = [];
  const touched = [];
  for (const n of notes) {
    if (!n || !n.words) continue;
    const ck = dayKeyOf(n.createdMs);
    if (ck === key) items.push({ title: n.title, path: n.path, words: n.words, folder: n.folder, at: n.createdMs });
    else if (dayKeyOf(n.mtimeMs) === key) touched.push({ title: n.title, path: n.path, words: n.words, folder: n.folder, at: n.mtimeMs });
  }
  items.sort((a, b) => b.at - a.at);
  touched.sort((a, b) => b.at - a.at);
  const today = startOfDay(new Date(now));
  const yKey = dayKeyOf(today.getTime() - 86400000);
  const yWords = daily[yKey] ? daily[yKey].words : 0;
  // 近七天：今天往前数 6 天到今天，左旧右新，给今天页画柱
  const week = [];
  for (let i = 6; i >= 0; i -= 1) {
    const ms = today.getTime() - i * 86400000;
    const k = dayKeyOf(ms);
    const d = daily[k];
    week.push({ key: k, words: d ? d.words : 0, score: scoreOf(d), today: i === 0 });
  }
  let weekSum = 0;
  for (const w of week) weekSum += w.words;
  const cur = daily[key];
  const snooze = readSnooze(now);
  return {
    key,
    entry: dayEntry(key, cur),
    items,
    newCount: items.length,
    edited: touched.length,
    touched: touched.slice(0, 15),
    card: todayCard(notes, now, snooze.paths),
    snoozed: Object.keys(snooze.paths).length,
    recap: weekWordsRecap(daily, now),
    refs: {
      yesterdayWords: yWords,
      avg7: Math.round(weekSum / 7),
      week,
      weekWords: weekSum,
      todayWords: cur ? cur.words : 0,
    },
  };
}

/** 笔记地图：目录分布 + 孤儿笔记 + 断链（指向不存在的笔记）。 */
function vaultMap(notes, limit, nowMs) {
  const lim = Math.max(1, Number(limit) || 12);
  // 孤儿卡的分数要和洞察页同一套算法（四因子），否则长文会显示满分却标着「太短/无链接」。
  const now0 = Number(nowMs) || Date.now();
  const inn = inLinkCounts(notes);
  const dirMap = new Map();
  const byName = new Set();
  for (const n of notes) {
    const key = n.folder || '根目录';
    const cur = dirMap.get(key) || { folder: key, notes: 0, words: 0 };
    cur.notes += 1;
    cur.words += n.words || 0;
    dirMap.set(key, cur);
    byName.add(basename(n.path).replace(/\.md$/i, ''));
    if (n.title) byName.add(n.title);
  }
  const incoming = new Map();
  const breaks = [];
  const seenBreak = new Set();
  for (const n of notes) {
    for (const t of n.linkTargets || []) {
      if (!byName.has(t)) {
        const sig = n.title + '\u0000' + t;
        if (!seenBreak.has(sig)) {
          seenBreak.add(sig);
          breaks.push({ from: n.title, to: t, path: n.path });
        }
        continue;
      }
      incoming.set(t, (incoming.get(t) || 0) + 1);
    }
  }
  const orphans = [];
  for (const n of notes) {
    if ((n.words || 0) < HEALTH_MIN_WORDS) continue;
    const base = basename(n.path).replace(/\.md$/i, '');
    if (incoming.has(base) || incoming.has(n.title)) continue;
    orphans.push({
      title: n.title,
      path: n.path,
      words: n.words,
      folder: n.folder,
      outLinks: n.links || 0,
      health: noteHealth(n, { nowMs: now0, inlinks: inLinkOf(inn, n) }),
      deadend: !(n.links || 0),
    });
  }
  orphans.sort((a, b) => b.words - a.words);
  const dirs = Array.from(dirMap.values()).sort((a, b) => b.words - a.words).slice(0, lim);
  return { dirs, orphans: orphans.slice(0, lim), breaks: breaks.slice(0, lim), totals: { dirs: dirMap.size, orphans: orphans.length, breaks: seenBreak.size, notes: notes.length } };
}

/**
 * 全库入链计数：key 是链接目标的写法（文件名去 .md 或标题），value 是「被链了几次」。
 * 抽出来是为了让体检和地图共用一次遍历——vaultMap 里本来就是这么算的，
 * 只是当时写在函数内部，洞察页拿不到。
 */
function inLinkCounts(notes) {
  const byName = new Set();
  for (const n of notes) {
    byName.add(basename(n.path).replace(/\.md$/i, ''));
    if (n.title) byName.add(n.title);
  }
  const incoming = new Map();
  for (const n of notes) {
    for (const t of n.linkTargets || []) {
      if (!byName.has(t)) continue;   // 断链不算入链，否则断链目标会凭空拿到健康分
      incoming.set(t, (incoming.get(t) || 0) + 1);
    }
  }
  return incoming;
}

/** 单篇被链了几次：文件名或标题任一对上就取较大值。 */
function inLinkOf(incoming, n) {
  if (!incoming) return 0;
  const base = basename(n.path).replace(/\.md$/i, '');
  return Math.max(incoming.get(base) || 0, n.title ? incoming.get(n.title) || 0 : 0);
}

/** 全库逐篇四因子体检，返回按分数升序（最差在前）。 */
function healthAll(notes, nowMs) {
  const incoming = inLinkCounts(notes);
  return notes
    .filter((n) => (n.words || 0) > 0)
    .map((n) => Object.assign(
      { title: n.title, path: n.path, folder: n.folder },
      noteHealth(n, { inlinks: inLinkOf(incoming, n), nowMs }),
    ))
    .sort((a, b) => a.score - b.score);
}

/** 洞察页用：最该补的前 N 篇。 */
function healthList(notes, nowMs) {
  return healthAll(notes, nowMs).slice(0, HEALTH_LIST_LIMIT);
}

/** 洞察页用：A/B/C/D 分布 + 平均分，一次算完省得客户端再遍历。 */
function healthStatsOf(all) {
  const counts = { A: 0, B: 0, C: 0, D: 0 };
  let sum = 0;
  for (const it of all) {
    counts[it.grade] += 1;
    sum += it.score;
  }
  return {
    counts,
    total: all.length,
    average: all.length ? Math.round(sum / all.length) : 0,
  };
}

/** 里程碑：累计词数/篇数、起点、连续天数、最佳一天。 */
function yearYears(daily) {
  const seen = new Set();
  for (const k of Object.keys(daily)) {
    if (!parseKey(k)) continue;
    seen.add(k.slice(0, 4));
  }
  const out = [...seen].sort();
  // 今年总在列表里，哪怕还没动笔
  const cur = String(new Date().getFullYear());
  if (out.indexOf(cur) < 0) out.push(cur);
  return out;
}

// 一年的画像：月度分布 + 最活跃月/星期 + 最高分的一天
function yearBook(notes, daily, year) {
  const y = Number(year) || new Date().getFullYear();
  const base = monthly(daily, y);
  const prefix = String(y) + '-';
  let activeDays = 0;
  let bestDay = null;
  let total = 0;
  const weekday = [0, 0, 0, 0, 0, 0, 0];
  for (const k of Object.keys(daily)) {
    if (k.slice(0, 5) !== prefix) continue;
    const e = daily[k];
    const sc = scoreOf(e);
    total += sc;
    if (sc > 0) activeDays += 1;
    if (!bestDay || sc > bestDay.score) bestDay = { key: k, score: sc, words: (e && e.words) || 0 };
    const d = parseKey(k);
    if (d) weekday[(d.getDay() + 6) % 7] += sc;
  }
  const weekdayItems = weekday.map((v, i) => ({ label: WEEKDAY_CN[i], value: v }));
  let topMonth = null;
  for (const m of base.months) {
    if (m.words > 0 && (!topMonth || m.words > topMonth.words)) topMonth = { month: m.month, label: m.label, words: m.words, score: m.score };
  }
  let topWeekday = null;
  for (const w of weekdayItems) {
    if (w.value > 0 && (!topWeekday || w.value > topWeekday.value)) topWeekday = w;
  }
  return {
    year: y,
    months: base.months,
    words: base.words,
    notes: base.notes,
    total,
    activeDays,
    bestDay,
    topMonth,
    weekday: weekdayItems,
    topWeekday,
  };
}

// 库档案：不隶属某一年，是整个库的底账
function libraryFacts(notes, daily) {
  const keys = Object.keys(daily).sort();
  let firstDay = null;
  let activeDays = 0;
  let sumWords = 0;
  for (const k of keys) {
    const e = daily[k];
    if (scoreOf(e) > 0) {
      activeDays += 1;
      if (!firstDay) firstDay = k;
    }
    sumWords += (e && e.words) || 0;
  }
  let longest = null;
  for (const note of notes) {
    if (!note || !note.words) continue;
    if (!longest || note.words > longest.words) longest = { title: note.title, path: note.path, words: note.words };
  }
  return {
    firstDay,
    activeDays,
    noteCount: notes.length,
    avgWords: activeDays ? Math.round(sumWords / activeDays) : 0,
    longest,
  };
}

function milestones(notes, daily, nowMs) {
  const now = nowMs == null ? Date.now() : nowMs;
  let totalWords = 0;
  let totalNotes = 0;
  let firstMs = 0;
  for (const n of notes) {
    if (!n) continue;
    totalWords += n.words || 0;
    if ((n.words || 0) > 0) totalNotes += 1;
    if (n.createdMs && (!firstMs || n.createdMs < firstMs)) firstMs = n.createdMs;
  }
  let bestDay = null;
  let activeDays = 0;
  for (const k of Object.keys(daily)) {
    if (!parseKey(k)) continue;
    const sc = scoreOf(daily[k]);
    if (sc > 0) activeDays += 1;
    if (!bestDay || sc > bestDay.score) bestDay = { key: k, score: sc, words: daily[k].words || 0 };
  }
  const st = streaks(daily, now);
  return {
    totalWords,
    totalNotes,
    firstKey: firstMs ? dayKeyOf(firstMs) : null,
    firstDays: firstMs ? Math.max(0, Math.floor((now - firstMs) / 86400000)) : 0,
    avgWordsPerDay: activeDays ? Math.round(totalWords / activeDays) : 0,
    activeDays,
    streakCurrent: st.current,
    streakBest: st.best,
    bestDay,
  };
}

// ---------------------------------------------------------------- vault scan

async function walk(dir, rootDir, out, depth) {
  if (depth > MAX_DEPTH) return;
  if (out.length >= MAX_FILES) return;
  let entries;
  try {
    entries = await fsp.readdir(dir, { withFileTypes: true });
  } catch (err) {
    return;
  }
  for (const ent of entries) {
    const full = join(dir, ent.name);
    if (excludedHit(relative(rootDir, full))) continue;
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name) || ent.name === writeDirName() || ent.name.endsWith('.bak')) continue;
      await walk(full, rootDir, out, depth + 1);
      continue;
    }
    if (!ent.isFile()) continue;
    if (!/\.md$/i.test(ent.name)) continue;
    if (out.length >= MAX_FILES) return;
    out.push(full);
  }
}

let cache = { vault: null, map: new Map(), scanMs: 0, files: 0, at: 0 };
let lastForceAt = 0;
// 库最近一次变动的时间戳。面板靠它判断「要不要重拉」，而不是让用户自己点刷新。
// 与 lastForceAt 分开：那个是节流用的，这个是给客户端看的信号。
let VAULT_STAMP = 0;

async function scanVault(vaultPath, force, hard) {
  const started = Date.now();
  // force 节流：连续强制全量扫描是本地 DoS 面，间隔不足时退化为走缓存。
  // hard=true 只给用户显式动作（/pulse-rescan）用：那是人按的，不是循环。
  const throttled = !!force && !hard && started - lastForceAt < MIN_FORCE_MS;
  const effectiveForce = !!force && !throttled;
  if (effectiveForce) lastForceAt = started;
  // 设置变了（词数上限/权重/排除项…）就不能复用旧 note，必须整份重扫
  const skey = settingsKey();
  const fresh = cache.skey === skey;
  // 切区间、翻页签会在几秒内连发多次请求，每次都重走 walk + stat 413 个文件纯属浪费。
  // 非强制请求在 SCAN_TTL_MS 内直接复用上一次的扫描结果；
  // 复用同一个 notes 数组，也让上面那个 views 缓存能真正命中。
  if (!effectiveForce && fresh && cache.vault === vaultPath && cache.result && started - cache.at < SCAN_TTL_MS) {
    // scanMs 照实报本次耗时（接近 0），notes 数组保持同一个引用
    return Object.assign({}, cache.result, { scanMs: Date.now() - started });
  }
  const files = [];
  await walk(vaultPath, vaultPath, files, 0);
  const nextMap = new Map();
  const notes = [];
  let skipped = 0;
  const BATCH = 12;
  for (let i = 0; i < files.length; i += BATCH) {
    const slice = files.slice(i, i + BATCH);
    const rows = await Promise.all(
      slice.map(async (full) => {
        let stat;
        try {
          stat = await fsp.stat(full);
        } catch (err) {
          return null;
        }
        const rel = relative(vaultPath, full);
        const cached = cache.vault === vaultPath ? cache.map.get(rel) : null;
        if (!effectiveForce && fresh && cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
          nextMap.set(rel, cached);
          return cached;
        }
        // 超大单篇只记元数据，不把正文读进内存
        if (stat.size > MAX_FILE_BYTES) {
          skipped += 1;
          const big = collectNote(rel, stat, '', ACTIVE_SETTINGS);
          big.size = stat.size;
          big.tooBig = true;
          nextMap.set(rel, big);
          return big;
        }
        let text = '';
        try {
          text = await fsp.readFile(full, 'utf8');
        } catch (err) {
          text = '';
        }
        const note = collectNote(rel, stat, text, ACTIVE_SETTINGS);
        if (!note) return null;
        note.size = stat.size;
        // 正文只留在内存里供全文检索用：不可枚举 ⇒ JSON.stringify / 结构化克隆都看不到它
        try {
          Object.defineProperty(note, 'body', { value: bodyOf(text), enumerable: false, configurable: true, writable: true });
        } catch (err) {
          /* 只读对象就放弃正文索引，检索自动退化为标题/标签/路径 */
        }
        nextMap.set(rel, note);
        return note;
      }),
    );
    for (const r of rows) if (r) notes.push(r);
  }
  const result = {
    notes,
    scanMs: Date.now() - started,
    files: files.length,
    truncated: files.length >= MAX_FILES,
    tooBig: skipped,
    throttled,
  };
  cache = { vault: vaultPath, map: nextMap, scanMs: result.scanMs, files: files.length, at: Date.now(), result, skey };
  return result;
}

// ---------------------------------------------------------------- think (3.0.0)
// 三份不联网、不用 key 也能给出的「下一步」清单：
// 悬而未决（正文里带问号 / TODO 的行）、断头笔记（写了个头就没再动）、主题流向（标签的升与降）。

const OPEN_LOOP_RE = /(TODO|FIXME|待查|待补|待定|待确认|待验证|待办|待想|待研究|待读|回头再|以后再|还没想|没想清|没想好|存疑|不确定)/i;
const QUESTION_END_RE = /[?？]\s*$/;

function openQuestions(notes, nowMs, opts) {
  const o = opts || {};
  const limit = Math.max(1, Math.min(80, Math.round(Number(o.limit) || 24)));
  const now = Number(nowMs) || Date.now();
  const out = [];
  for (const note of notes || []) {
    const body = note && typeof note.body === 'string' ? note.body : '';
    if (!body) continue;
    const lines = body.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      let line = lines[i].trim();
      if (!line) continue;
      if (/^```/.test(line) || /^\|/.test(line) || /^#{1,6}\s/.test(line)) continue;
      line = line.replace(/^[-*+]\s+/, '').replace(/^\[[ xX]\]\s+/, '').replace(/^>\s*/, '').trim();
      if (line.length < 6 || line.length > 160) continue;
      const isQ = QUESTION_END_RE.test(line);
      const isTodo = OPEN_LOOP_RE.test(line);
      if (!isQ && !isTodo) continue;
      const at = note.mtimeMs || note.createdMs || now;
      out.push({
        title: note.title || '',
        path: note.path || '',
        text: line.slice(0, 140),
        kind: isQ ? 'question' : 'todo',
        daysAgo: Math.max(0, Math.floor((now - at) / 86400000)),
      });
      if (out.length >= 600) break;
    }
    if (out.length >= 600) break;
  }
  out.sort((a, b) => b.daysAgo - a.daysAgo || a.text.localeCompare(b.text));
  return out.slice(0, limit);
}

function draftNotes(notes, nowMs, opts) {
  const o = opts || {};
  const limit = Math.max(1, Math.min(40, Math.round(Number(o.limit) || 8)));
  const maxWords = Math.max(20, Math.round(Number(o.maxWords) || 120));
  const ageGate = Number.isFinite(Number(o.minAgeDays)) ? Number(o.minAgeDays) : 2;
  const now = Number(nowMs) || Date.now();
  const out = [];
  for (const note of notes || []) {
    if (!note || !(note.words > 0) || note.words > maxWords) continue;
    const at = note.mtimeMs || note.createdMs || now;
    const daysAgo = Math.max(0, Math.floor((now - at) / 86400000));
    if (daysAgo < ageGate) continue;
    out.push({ title: note.title || '', path: note.path || '', folder: note.folder || '', words: note.words, daysAgo });
  }
  out.sort((a, b) => b.daysAgo - a.daysAgo || a.words - b.words);
  return out.slice(0, limit);
}

function tagMomentum(notes, nowMs, opts) {
  const o = opts || {};
  const win = Math.max(7, Math.min(120, Math.round(Number(o.windowDays) || 30)));
  const limit = Math.max(1, Math.min(20, Math.round(Number(o.limit) || 6)));
  const now = Number(nowMs) || Date.now();
  const cutNow = now - win * 86400000;
  const cutBefore = now - 2 * win * 86400000;
  const cur = new Map();
  const prev = new Map();
  for (const note of notes || []) {
    if (!note) continue;
    const at = note.mtimeMs || note.createdMs || 0;
    const bucket = at >= cutNow ? cur : at >= cutBefore ? prev : null;
    if (!bucket) continue;
    const seen = new Set();
    for (const raw of note.tags || []) {
      const tg = normTag(raw);
      if (!tg || seen.has(tg)) continue;
      seen.add(tg);
      bucket.set(tg, (bucket.get(tg) || 0) + 1);
    }
  }
  const all = new Set([...cur.keys(), ...prev.keys()]);
  const rows = [];
  for (const tg of all) {
    const a = cur.get(tg) || 0;
    const b = prev.get(tg) || 0;
    if (a + b < 2) continue;
    rows.push({ tag: tg, now: a, before: b, delta: a - b });
  }
  rows.sort((x, y) => y.delta - x.delta || y.now - x.now || x.tag.localeCompare(y.tag));
  return {
    windowDays: win,
    rising: rows.filter((r) => r.delta > 0).slice(0, limit),
    falling: rows.filter((r) => r.delta < 0).sort((x, y) => x.delta - y.delta || y.before - x.before).slice(0, limit),
  };
}

function thinkView(notes, nowMs) {
  return {
    open: openQuestions(notes, nowMs, { limit: 24 }),
    drafts: draftNotes(notes, nowMs, { limit: 12 }),
    momentum: tagMomentum(notes, nowMs, { windowDays: 30, limit: 6 }),
  };
}

// ---------------------------------------------------------------- AI (3.0.0)
// 自带 key，OpenAI 兼容的 /chat/completions。key 只落在本机 config.json 的 ai 段：
// 不进 panel payload、不进导出、不进工具输出。没点按钮，一条请求都不会发出去。

const AI_PRESETS = [
  { id: 'deepseek', name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  { id: 'openai', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { id: 'ollama', name: 'Ollama 本机', baseUrl: 'http://127.0.0.1:11434/v1', model: 'qwen2.5:7b' },
  { id: 'custom', name: '自定义（OpenAI 兼容）', baseUrl: '', model: '' },
];

function aiRawConfig() {
  const c = readConfig();
  const a = c && typeof c.ai === 'object' && c.ai ? c.ai : {};
  return {
    baseUrl: String(a.baseUrl || '').trim().slice(0, 300),
    model: String(a.model || '').trim().slice(0, 120),
    apiKey: String(a.apiKey || '').trim().slice(0, 400),
  };
}

function aiPublicConfig() {
  const a = aiRawConfig();
  return {
    baseUrl: a.baseUrl,
    model: a.model,
    hasKey: Boolean(a.apiKey),
    keyTail: a.apiKey ? a.apiKey.slice(-4) : '',
    ready: Boolean(a.baseUrl && a.model && (a.apiKey || /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])/i.test(a.baseUrl))),
    presets: AI_PRESETS,
  };
}

function aiSaveConfig(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const prev = aiRawConfig();
  const next = {
    baseUrl: r.baseUrl === undefined ? prev.baseUrl : String(r.baseUrl || '').trim().slice(0, 300),
    model: r.model === undefined ? prev.model : String(r.model || '').trim().slice(0, 120),
    apiKey: r.clearKey === true ? '' : (r.apiKey ? String(r.apiKey).trim().slice(0, 400) : prev.apiKey),
  };
  writeConfig({ ai: next });
  return aiPublicConfig();
}

const AI_DEFAULT_TIMEOUT = 60000;

async function aiChat(messages, opts) {
  const o = opts || {};
  const a = aiRawConfig();
  if (!a.baseUrl || !a.model) {
    const e = new Error('还没有配置 AI 接口（需要 base URL 和模型名）。');
    e.code = 'ai-not-configured';
    throw e;
  }
  if (typeof fetch !== 'function') {
    const e = new Error('当前运行时没有 fetch。');
    e.code = 'ai-no-fetch';
    throw e;
  }
  const url = a.baseUrl.replace(/\/+$/, '') + '/chat/completions';
  const ctrl = new AbortController();
  const timer = setTimeout(() => { try { ctrl.abort(); } catch (err) { /* ignore */ } }, Math.max(5000, Math.round(Number(o.timeoutMs) || AI_DEFAULT_TIMEOUT)));
  try {
    const headers = { 'content-type': 'application/json' };
    if (a.apiKey) headers.authorization = 'Bearer ' + a.apiKey;
    const res = await fetch(url, {
      method: 'POST',
      headers,
      signal: ctrl.signal,
      body: JSON.stringify({
        model: a.model,
        messages,
        temperature: o.temperature === undefined ? 0.6 : o.temperature,
        max_tokens: Math.max(64, Math.round(Number(o.maxTokens) || 900)),
        stream: false,
      }),
    });
    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch (err) { data = null; }
    if (!res.ok) {
      const msg = (data && data.error && (data.error.message || data.error)) || ('HTTP ' + res.status);
      const e = new Error(String(msg).slice(0, 300));
      e.code = 'ai-http-' + res.status;
      throw e;
    }
    const choice = data && data.choices && data.choices[0];
    const out = (choice && choice.message && choice.message.content) || (choice && choice.text) || '';
    if (!String(out).trim()) {
      const e = new Error('模型返回了空内容。');
      e.code = 'ai-empty';
      throw e;
    }
    return { text: String(out).trim(), model: (data && data.model) || a.model, usage: (data && data.usage) || null };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      const e = new Error('请求超时。');
      e.code = 'ai-timeout';
      throw e;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/** 把某个区间的统计压成一段纯文本（只含数字、标签、标题和带问号的句子），交给用户自己的模型。 */
function buildAiContext(notes, daily, nowMs, opts) {
  const o = opts || {};
  const period = o.period === 'month' ? 30 : 7;
  const withTitles = o.withTitles !== false;
  const now = Number(nowMs) || Date.now();

  function slice(endMs) {
    let words = 0;
    let added = 0;
    let links = 0;
    let active = 0;
    let best = 0;
    let bestKey = '';
    for (let i = period - 1; i >= 0; i -= 1) {
      const k = dayKeyOf(endMs - i * 86400000);
      const d = daily && daily[k];
      if (!d) continue;
      words += d.words || 0;
      added += d.notes || 0;
      links += d.links || 0;
      const sc = scoreOf(d);
      if (sc > 0) active += 1;
      if (sc > best) { best = sc; bestKey = k; }
    }
    return { words, added, links, active, best, bestKey };
  }

  const cur = slice(now);
  const prev = slice(now - period * 86400000);
  const delta = prev.words ? Math.round(((cur.words - prev.words) / prev.words) * 100) : null;
  const st = streaks(daily || {}, now);
  const endKey = dayKeyOf(now);
  const startKey = dayKeyOf(now - (period - 1) * 86400000);
  const lines = [];
  lines.push('今天是 ' + endKey + '。窗口：近 ' + period + ' 天（' + startKey + ' ~ ' + endKey + '）。');
  lines.push('');
  lines.push('## 数字');
  lines.push('- 写下的词：' + cur.words + '；上一个 ' + period + ' 天 ' + prev.words + '，变化 ' + (delta === null ? '—' : (delta > 0 ? '+' : '') + delta + '%'));
  lines.push('- 新笔记 ' + cur.added + ' 篇 · 新链接 ' + cur.links + ' 条 · 活跃 ' + cur.active + '/' + period + ' 天');
  if (cur.bestKey) lines.push('- 最高的一天：' + cur.bestKey + '（' + cur.best + ' 分）');
  lines.push('- 连续写作 ' + st.current + ' 天；最长 ' + st.best + ' 天');
  const days = [];
  for (let i = period - 1; i >= 0; i -= 1) {
    const k = dayKeyOf(now - i * 86400000);
    const d = daily && daily[k];
    days.push(k.slice(5) + ' ' + (d ? d.words : 0));
  }
  lines.push('- 每天词数：' + days.join(' | '));

  const hours = new Array(24).fill(0);
  for (const n of notes || []) {
    if (!n || !(n.words > 0)) continue;
    hours[new Date(n.mtimeMs || n.createdMs || 0).getHours()] += n.words;
  }
  let peak = 0;
  for (let i = 1; i < 24; i += 1) if (hours[i] > hours[peak]) peak = i;
  lines.push('');
  lines.push('## 时段');
  lines.push('最常在 ' + peak + ' 点前后写（按词数）。');

  const tags = tagTop(notes || [], 8);
  if (tags.length) {
    lines.push('');
    lines.push('## 主题');
    lines.push('常写标签：' + tags.map((x) => x.tag + ' ×' + x.count).join('、'));
    const mom = tagMomentum(notes || [], now, { windowDays: period, limit: 5 });
    if (mom.rising.length) lines.push('升温：' + mom.rising.map((r) => r.tag + '（' + r.before + '→' + r.now + '）').join('、'));
    if (mom.falling.length) lines.push('降温：' + mom.falling.map((r) => r.tag + '（' + r.before + '→' + r.now + '）').join('、'));
  }

  if (withTitles) {
    const recent = (notes || []).slice().sort((a, b) => (b.mtimeMs || 0) - (a.mtimeMs || 0)).slice(0, 12);
    if (recent.length) {
      lines.push('');
      lines.push('## 最近动过的笔记');
      for (const n of recent) lines.push('- ' + n.title + '（' + (n.words || 0) + ' 词，' + (n.folder || '根') + '）');
    }
    const open = openQuestions(notes || [], now, { limit: 5 });
    if (open.length) {
      lines.push('');
      lines.push('## 悬而未决（以前写下的问句或 TODO，还没答）');
      for (const q of open) lines.push('- 「' + q.text + '」——' + q.title + '，挂了 ' + q.daysAgo + ' 天');
    }
    const drafts = draftNotes(notes || [], now, { limit: 5 });
    if (drafts.length) {
      lines.push('');
      lines.push('## 断头笔记（写了个头就没再动）');
      for (const d of drafts) lines.push('- ' + d.title + '（' + d.words + ' 词，' + d.daysAgo + ' 天没动）');
    }
  }
  return lines.join('\n');
}

function aiReviewSystem(tone) {
  const toneLine = {
    plain: '平实、坦率，像一个认真但不端着的朋友。',
    coach: '像一个带你的教练：直接、具体，可以点名批评，但不刻薄。',
    sharp: '更冷、更短，句子要短；只下判断，不铺垫。',
  }[tone] || '平实、坦率。';
  return [
    '你是 Pulsewright 的写作复盘助手。用户把自己本地 Obsidian 库的统计数据发给你，你只依据这些数据说话。',
    '',
    '规则：',
    '1. 只用数据里出现的事实和数字说话，不编造；数据没有的，不提。',
    '2. 不灌鸡汤，不写「继续加油」「你已经很棒了」这类空话。',
    '3. 用第二人称「你」，中文，输出 Markdown，全文 180~320 字。',
    '4. 只用下面三个二级标题，按顺序：',
    '## 这段时间你做了什么',
    '## 一个值得说的模式',
    '## 下一步就做一件事',
    '5. 「下一步」只给一件具体、今天就能做完、可验证的事，不要列三件。',
    '6. 如果数据很少、几乎没有记录，就直说，不要硬凑。',
    '',
    '语气：' + toneLine,
  ].join('\n');
}

function aiQuestionsSystem() {
  return [
    '你是 Pulsewright 里帮用户决定「下一篇写什么」的助手。根据用户库里的统计、标题、悬而未决的问句和断头笔记，给出 3 个可以马上动笔的具体问题。',
    '要求：',
    '- 每个问题 ≤ 40 个汉字，是一个真正的问题（能回答的句子），不是任务（不要「写一篇…」）。',
    '- 优先接着用户已经写过的东西往下问，不要凭空开新题。',
    '- 只输出一个 JSON 数组：["问题1","问题2","问题3"]，不要其他文字，不要代码块。',
  ].join('\n');
}

function parseAiQuestions(text) {
  const raw = String(text || '').trim();
  const tryJson = (s) => {
    try {
      const v = JSON.parse(s);
      if (Array.isArray(v)) return v.map((x) => String(x || '').trim()).filter((x) => x.length >= 4 && x.length <= 120).slice(0, 3);
    } catch (err) { /* ignore */ }
    return null;
  };
  let arr = tryJson(raw);
  if (arr) return arr;
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(raw);
  if (fenced) { arr = tryJson(fenced[1].trim()); if (arr) return arr; }
  const bracket = /\[[\s\S]*\]/.exec(raw);
  if (bracket) { arr = tryJson(bracket[0]); if (arr) return arr; }
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.、)])\s*/, '').replace(/^["「【]|["」】]$/g, '').trim())
    .filter((l) => l.length >= 4 && l.length <= 120);
  return lines.slice(0, 3);
}

function fmtThink(v) {
  const lines = [];
  lines.push('知识脉冲 · 下一步清单');
  if (v.open && v.open.length) {
    lines.push('悬而未决（' + v.open.length + ' 条，最久的在前）：');
    for (const q of v.open.slice(0, 8)) lines.push('  · 「' + q.text + '」——' + q.title + '，挂了 ' + q.daysAgo + ' 天');
  } else lines.push('悬而未决：没有。');
  if (v.drafts && v.drafts.length) {
    lines.push('断头笔记（写了开头就没再动）：');
    for (const d of v.drafts.slice(0, 6)) lines.push('  · ' + d.title + '（' + d.words + ' 词，' + d.daysAgo + ' 天没动）');
  }
  if (v.momentum) {
    if (v.momentum.rising && v.momentum.rising.length) lines.push('升温的标签：' + v.momentum.rising.map((r) => r.tag + ' ' + r.before + '→' + r.now).join('、'));
    if (v.momentum.falling && v.momentum.falling.length) lines.push('降温的标签：' + v.momentum.falling.map((r) => r.tag + ' ' + r.before + '→' + r.now).join('、'));
  }
  return lines.join('\n');
}

function createThinkTool() {
  return {
    name: 'writing_pulse_think',
    description: '读本地 Obsidian 库的「下一步」清单（只读、不联网）：悬而未决的问题（正文里带问号或 TODO 的句子）、写了开头就没再动的断头笔记、近 30 天标签的升温/降温。用户问「我还有什么没做完」「下一篇写什么」「最近在关注什么」时用它。',
    parameters: {
      type: 'object',
      properties: {
        openLimit: { type: 'number', description: '悬而未决最多返回几条，默认 12，最大 40' },
        draftLimit: { type: 'number', description: '断头笔记最多返回几条，默认 8，最大 20' },
      },
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object' },
      render(args, value) {
        return [{ type: 'text', text: String(value && value.text ? value.text : fmtThink((value && value.view) || {})) }];
      },
    },
    async execute(args) {
      const a = args || {};
      const cur = await currentNotes(false);
      if (!cur) return { ok: false, error: 'vault-missing', text: '没有找到知识库路径。' };
      const now = Date.now();
      const view = {
        open: openQuestions(cur.notes, now, { limit: Number(a.openLimit) || 12 }),
        drafts: draftNotes(cur.notes, now, { limit: Number(a.draftLimit) || 8 }),
        momentum: tagMomentum(cur.notes, now, { windowDays: 30, limit: 6 }),
      };
      return { ok: true, view, text: fmtThink(view) };
    },
  };
}

// ---------------------------------------------------------------- config

function configDir() {
  const base = process.env.DSH_PROFILE_DIR || join(homedir(), '.dsh');
  return join(base, 'pulsewright-data');
}

function configFile() {
  return join(configDir(), 'config.json');
}

function readConfig() {
  try {
    return JSON.parse(readFileSync(configFile(), 'utf8'));
  } catch (err) {
    return {};
  }
}

function writeConfig(patch) {
  const dir = configDir();
  try {
    mkdirSync(dir, { recursive: true });
  } catch (err) {
    /* ignore */
  }
  const next = Object.assign({}, readConfig(), patch);
  // 原子写：先写临时文件再 rename，避免崩在半截 JSON（readConfig 会静默丢配置）
  const file = configFile();
  const tmp = file + '.tmp';
  writeFileSync(tmp, JSON.stringify(next, null, 2), 'utf8');
  renameSync(tmp, file);
  return next;
}

// ---------------------------------------------------------------- snooze (今日一卡：先放着)

function snoozeFile() {
  return join(configDir(), 'snooze.json');
}

/** 读今天的「放下」集合；不是今天的记录直接当空的（跨天作废，不需要清理任务）。 */
function readSnooze(nowMs) {
  const key = dayKeyOf(nowMs == null ? Date.now() : nowMs);
  let raw;
  try {
    raw = JSON.parse(readFileSync(snoozeFile(), 'utf8'));
  } catch (err) {
    return { day: key, paths: Object.create(null) };
  }
  if (!raw || raw.day !== key || !raw.paths || typeof raw.paths !== 'object') {
    return { day: key, paths: Object.create(null) };
  }
  const paths = Object.create(null);
  for (const k of Object.keys(raw.paths)) paths[k] = 1;
  return { day: key, paths };
}

function writeSnooze(paths, nowMs) {
  const dir = configDir();
  try {
    mkdirSync(dir, { recursive: true });
  } catch (err) {
    /* ignore */
  }
  const day = dayKeyOf(nowMs == null ? Date.now() : nowMs);
  const clean = Object.create(null);
  for (const k of Object.keys(paths || {})) clean[k] = 1;
  const file = snoozeFile();
  const tmp = file + '.tmp';
  writeFileSync(tmp, JSON.stringify({ day, paths: clean }, null, 2), 'utf8');
  renameSync(tmp, file);
  return { day, paths: clean };
}

// ---------------------------------------------------------------- memos (速记)

const MEMO_MAX = 200;
const MEMO_TEXT_MAX = 4000;

function memoFile() {
  return join(configDir(), 'memos.json');
}

function readMemos() {
  let raw;
  try {
    raw = JSON.parse(readFileSync(memoFile(), 'utf8'));
  } catch (err) {
    return [];
  }
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m) => m && typeof m.text === 'string')
    .slice(0, MEMO_MAX)
    .map((m) => ({ id: String(m.id || ''), text: m.text, at: Number(m.at) || 0 }));
}

function writeMemos(list) {
  const dir = configDir();
  try {
    mkdirSync(dir, { recursive: true });
  } catch (err) {
    /* ignore */
  }
  const list2 = (Array.isArray(list) ? list : []).slice(0, MEMO_MAX);
  const file = memoFile();
  const tmp = file + '.tmp';
  writeFileSync(tmp, JSON.stringify(list2, null, 2), 'utf8');
  renameSync(tmp, file);
  return list2;
}

// ---------------------------------------------------------------- focus sessions
// 结构：{ 'YYYY-MM-DD': [[startMs, endMs], ...] }
// 只存区间，不存笔记名——这里要知道的是「人坐在那儿写了多久」，不是写了什么。

function sessionsFile() {
  return join(configDir(), 'sessions.json');
}

function readSessions() {
  // focusPending 是「已记下但还没到写盘时间」的那一份。读的时候必须把它算进来，
  // 否则刚保存完笔记立刻看面板，专注时长还停在上一次的估算值上。
  const base = readSessionsDisk();
  if (!focusPending) return base;
  const out = Object.assign({}, base);
  for (const key of Object.keys(focusPending)) {
    const list = focusPending[key];
    if (!Array.isArray(list) || !list.length) continue;
    out[key] = list.map((s) => [Number(s[0]), Number(s[1])]);
  }
  return out;
}

function readSessionsDisk() {
  let raw;
  try {
    raw = JSON.parse(readFileSync(sessionsFile(), 'utf8'));
  } catch (err) {
    return {};
  }
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  for (const key of Object.keys(raw)) {
    if (!parseKey(key)) continue;
    const list = Array.isArray(raw[key]) ? raw[key] : [];
    const clean = [];
    for (const pair of list) {
      if (!Array.isArray(pair) || pair.length < 2) continue;
      const a = Number(pair[0]);
      const b = Number(pair[1]);
      if (!isFinite(a) || !isFinite(b) || b < a) continue;
      clean.push([a, b]);
    }
    if (clean.length) out[key] = clean;
  }
  return out;
}

function writeSessions(all) {
  const dir = configDir();
  try {
    mkdirSync(dir, { recursive: true });
  } catch (err) {
    /* ignore */
  }
  // 只留最近 SESSION_KEEP_DAYS 天：会话明细是「最近的专注状态」，老数据没有用处
  const cutoff = dayKeyOf(Date.now() - SESSION_KEEP_DAYS * 86400000);
  const out = {};
  for (const key of Object.keys(all || {}).sort()) {
    if (key < cutoff) continue;
    const list = all[key];
    if (!Array.isArray(list) || !list.length) continue;
    out[key] = list.slice(-MAX_SESSIONS_PER_DAY);
  }
  const file = sessionsFile();
  const tmp = file + '.tmp';
  writeFileSync(tmp, JSON.stringify(out), 'utf8');
  renameSync(tmp, file);
  return out;
}

/** 把一个时间点并进当天会话：与上一段相隔不超过 gapMs 就续上，否则开新段。 */
function mergeSession(list, ts, gapMs) {
  const out = Array.isArray(list) ? list.map((s) => [Number(s[0]), Number(s[1])]) : [];
  const gap = Number(gapMs) > 0 ? Number(gapMs) : SESSION_GAP_MIN * 60000;
  if (!out.length) return [[ts, ts]];
  const last = out[out.length - 1];
  if (ts >= last[0] && ts - last[1] <= gap) {
    last[1] = Math.max(last[1], ts);
    return out;
  }
  // 时钟回拨或补记：插到开头，不破坏已有区间
  if (ts < last[0]) {
    out.unshift([ts, ts]);
    return out;
  }
  out.push([ts, ts]);
  return out;
}

/** 会话总秒数：单点会话按 1 分钟计，否则一堆 0 秒段会得出「今天专注 0 秒」。 */
function sessionSeconds(list) {
  if (!Array.isArray(list)) return 0;
  let sec = 0;
  for (const s of list) {
    if (!s || s.length < 2) continue;
    const d = (Number(s[1]) - Number(s[0])) / 1000;
    sec += d > 0 ? d : 60;
  }
  return sec;
}

/** 有实测会话的日期用实测时长；其余仍按词数估算，并在 timeQuality 上标出来。 */
function applySessions(daily, sessions) {
  if (!daily) return daily;
  // 只有会话没有笔记的那天也要进来：凌晨记了几笔、当天还没落盘笔记时，
  // 光遍历 daily 会把这段实测时长整段丢掉。
  if (sessions) {
    for (const key of Object.keys(sessions)) {
      if (!daily[key] && parseKey(key)) {
        daily[key] = { words: 0, notes: 0, links: 0, revisions: 0 };
      }
    }
  }
  for (const key of Object.keys(daily)) {
    const list = sessions && sessions[key];
    const sec = sessionSeconds(list);
    if (sec > 0) {
      daily[key].focusSec = Math.min(6 * 3600, Math.round(sec));
      daily[key].timeQuality = 'measured';
    } else {
      // 估算口径抄 Obsidian 端 finalizeDaily：每字 0.6 秒，封顶 6 小时
      daily[key].focusSec = Math.min(6 * 3600, Math.round((daily[key].words || 0) * 0.6));
      daily[key].timeQuality = 'estimated';
    }
  }
  return daily;
}

/** buildDaily 保持纯函数（测试依赖），会话注入单独一层。 */
function dailyWithSessions(notes) {
  return applySessions(buildDaily(notes), readSessions());
}

let focusTimer = null;
let focusPending = null;
let exitHooked = false;

/** 把内存里待写的那份立刻落盘。计时器、进程退出、测试三处共用。 */
function flushFocus() {
  if (focusTimer) {
    clearTimeout(focusTimer);
    focusTimer = null;
  }
  const pending = focusPending;
  focusPending = null;
  if (!pending) return null;
  try {
    return writeSessions(pending);
  } catch (err) {
    return null;
  }
}

/** 记一次编辑事件；写盘走 3 秒防抖，连续保存不会把磁盘打满。 */
function recordFocus(ts) {
  const at = typeof ts === 'number' && isFinite(ts) ? ts : Date.now();
  const key = dayKeyOf(at);
  const all = focusPending || readSessions();
  const gapMin = Number(ACTIVE_SETTINGS.sessionGapMin) > 0 ? Number(ACTIVE_SETTINGS.sessionGapMin) : SESSION_GAP_MIN;
  const merged = mergeSession(all[key], at, gapMin * 60000);
  all[key] = merged.length > MAX_SESSIONS_PER_DAY ? merged.slice(-MAX_SESSIONS_PER_DAY) : merged;
  focusPending = all;
  if (focusTimer) return all[key];
  focusTimer = setTimeout(flushFocus, FOCUS_FLUSH_MS);
  if (focusTimer.unref) focusTimer.unref();
  if (!exitHooked) {
    exitHooked = true;
    process.once('exit', flushFocus);
  }
  return all[key];
}

// 只有 .md 的改动算写作：Obsidian 每次保存都会重写工作区缓存、缩略图、.obsidian/*，
// 那些事件跟「人在写东西」无关，全算进去会把专注时长虚增几倍。
function isNotePath(rel) {
  const s = String(rel || '').split(sep).join('/');
  if (!s) return false;
  if (s.indexOf('.obsidian/') === 0 || s.indexOf('.trash/') === 0) return false;
  if (s.indexOf('/.obsidian/') !== -1 || s.indexOf('/.trash/') !== -1) return false;
  return /\.md$/i.test(s);
}

/**
 * 递归监听库目录，把保存事件收成会话时间戳。
 * Cordis 的 fs 事件只覆盖 DSH 自己写的文件，Obsidian 那边保存它看不到；
 * 文件系统层是唯一两边都能收到的地方，所以这里直接 fs.watch。
 * 返回 stop 函数，交给 ctx.effect 回收。
 */
function startFocusWatch() {
  // 测试与 CI 用：库是真实库，但绝不能让别处的写盘事件污染会话数据
  if (process.env.PULSEWRIGHT_NOWATCH === '1') return () => {};
  const v = resolveVault();
  if (!v.path || !existsSync(v.path)) return () => {};
  let watcher = null;
  let pending = null;
  let stopped = false;
  const bump = () => {
    if (pending) return;
    pending = setTimeout(() => {
      pending = null;
      if (stopped) return;
      // 刷新信号与专注记录是两件事：关掉 trackLive 只是不记时长，库变了照样要通知面板
      VAULT_STAMP = Date.now();
      if (ACTIVE_SETTINGS && ACTIVE_SETTINGS.trackLive === false) return;
      try {
        recordFocus(Date.now());
      } catch (err) {
        /* 记录失败不该冒泡到编辑器 */
      }
    }, FOCUS_DEBOUNCE_MS);
    if (pending.unref) pending.unref();
  };
  try {
    watcher = watch(v.path, { recursive: true, persistent: false }, (evt, file) => {
      if (!isNotePath(file)) return;
      // rename 既可能是新建也可能是改名，两种都算「这个文件刚被动过」
      if (evt !== 'change' && evt !== 'rename') return;
      bump();
    });
  } catch (err) {
    // 库在 OneDrive/网盘上、或权限不足时 recursive watch 会直接抛，退化为不记录
    return () => {};
  }
  return () => {
    stopped = true;
    if (pending) clearTimeout(pending);
    if (watcher) {
      try {
        watcher.close();
      } catch (err) {
        /* ignore */
      }
    }
  };
}

function memoId(nowMs) {
  return (nowMs || Date.now()).toString(36) + Math.random().toString(36).slice(2, 8);
}

/** 新增一条速记；空文本直接忽略。 */
function addMemo(text, nowMs) {
  const body = typeof text === 'string' ? text.trim().slice(0, MEMO_TEXT_MAX) : '';
  if (!body) return readMemos();
  const at = typeof nowMs === 'number' && isFinite(nowMs) ? nowMs : Date.now();
  const next = [{ id: memoId(at), text: body, at }].concat(readMemos());
  return writeMemos(next);
}

/** 改一条速记；找不到 id 时原样返回。 */
function updateMemo(id, text) {
  const body = typeof text === 'string' ? text.trim().slice(0, MEMO_TEXT_MAX) : '';
  const list = readMemos();
  const hit = list.filter((m) => m.id === String(id))[0];
  if (!hit) return list;
  if (!body) return writeMemos(list.filter((m) => m.id !== hit.id));
  hit.text = body;
  return writeMemos(list);
}

/** 删一条速记。 */
function removeMemo(id) {
  const list = readMemos();
  const kept = list.filter((m) => m.id !== String(id));
  if (kept.length === list.length) return list;
  return writeMemos(kept);
}

// ---------------------------------------------------------------- 面板补给（日详情 / 搜索 / 久未更新 / 自定义赛道 / 导出）

/** 某一天的详情：当天新建与当天修订的笔记，各按时间倒序。 */
function dayDetail(notes, daily, key, nowMs) {
  const entry = dayEntry(key, daily && daily[key]);
  const created = [];
  const edited = [];
  for (const note of notes || []) {
    if (!note || !(note.words > 0)) continue;
    const row = { title: note.title, path: note.path, words: note.words, folder: note.folder, tags: note.tags || [] };
    if (dayKeyOf(note.createdMs) === key) created.push(Object.assign({ at: note.createdMs }, row));
    else if (dayKeyOf(note.mtimeMs) === key) edited.push(Object.assign({ at: note.mtimeMs }, row));
  }
  const byAt = (a, b) => (b.at || 0) - (a.at || 0);
  created.sort(byAt);
  edited.sort(byAt);
  return {
    key,
    entry,
    created: created.slice(0, 40),
    edited: edited.slice(0, 40),
    createdTotal: created.length,
    editedTotal: edited.length,
  };
}

/** 久未更新：超过 days 天没动过的笔记，越久越靠前。 */
function staleNotes(notes, nowMs, opts) {
  const o = opts || {};
  const days = Number(o.days) || 90;
  const limit = Number(o.limit) || 12;
  const now = nowMs || Date.now();
  const out = [];
  for (const note of notes || []) {
    if (!note || !(note.words > 0)) continue;
    const at = note.mtimeMs || note.createdMs || now;
    const daysAgo = Math.floor((now - at) / 86400000);
    if (daysAgo < days) continue;
    out.push({ title: note.title, path: note.path, words: note.words, folder: note.folder, at, daysAgo });
  }
  out.sort((a, b) => b.daysAgo - a.daysAgo || b.words - a.words);
  return out.slice(0, limit);
}

/** 找笔记：标题优先，其次标签与路径；只返回索引字段，不带正文。 */
/** 在正文里找 query，截一段上下文；返回 {snippet, hits} 或 null。 */
function snippetOf(body, query, width) {
  if (!body) return null;
  const w = Math.max(20, Math.min(120, Number(width) || 46));
  const low = body.toLowerCase();
  const at = low.indexOf(query);
  if (at < 0) return null;
  let hits = 0;
  let from = at;
  while (from >= 0) {
    hits += 1;
    if (hits > 200) break;
    from = low.indexOf(query, from + query.length);
  }
  const start = Math.max(0, at - w);
  const end = Math.min(body.length, at + query.length + w);
  const raw = body.slice(start, end).replace(/\s+/g, ' ').trim();
  return { snippet: (start > 0 ? '…' : '') + raw + (end < body.length ? '…' : ''), hits, at };
}

/**
 * 检索笔记：标题 > 标签/路径 > 正文。
 * opts.body === false 时跳过正文（旧行为）；opts.snippetWidth 控制上下文宽度。
 */
function searchNotes(notes, q, limit, opts) {
  const o = opts || {};
  const query = String(q || '').trim().toLowerCase();
  if (!query) return [];
  const lim = Math.max(1, Math.min(100, Number(limit) || 30));
  const wantBody = o.body !== false;
  const width = Number(o.snippetWidth) || 46;
  const out = [];
  for (const note of notes || []) {
    if (!note) continue;
    const title = String(note.title || '').toLowerCase();
    const path = String(note.path || '').toLowerCase();
    const tags = (note.tags || []).map((x) => normTag(x)).filter(Boolean);
    let rank = 0;
    let where = '';
    if (title === query) { rank = 4; where = 'title'; }
    else if (title.indexOf(query) === 0) { rank = 3; where = 'title'; }
    else if (title.indexOf(query) >= 0) { rank = 2; where = 'title'; }
    else if (tags.some((x) => x === query || x.indexOf(query) >= 0)) { rank = 1.6; where = 'tag'; }
    else if (path.indexOf(query) >= 0) { rank = 1.4; where = 'path'; }
    let hit = null;
    if (wantBody) {
      hit = snippetOf(note.body, query, width);
      if (hit && !rank) { rank = 1 + Math.min(hit.hits, 9) * 0.05; where = 'body'; }
    }
    if (!rank) continue;
    out.push({
      rank,
      where,
      title: note.title,
      path: note.path,
      words: note.words || 0,
      folder: note.folder,
      at: note.mtimeMs || 0,
      tags,
      snippet: hit ? hit.snippet : '',
      hits: hit ? hit.hits : 0,
    });
  }
  out.sort((a, b) => b.rank - a.rank || b.at - a.at);
  return out.slice(0, lim).map((x) => ({
    title: x.title, path: x.path, words: x.words, folder: x.folder, at: x.at, tags: x.tags,
    where: x.where, snippet: x.snippet, hits: x.hits,
  }));
}

/** 解析自定义赛道：一行一条「名称 | 匹配 | 每周几次」，# 开头当注释。 */
function parseLanesText(text) {
  const out = [];
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.charAt(0) === '#') continue;
    const parts = line.split('|').map((x) => x.trim());
    const name = parts[0];
    if (!name) continue;
    const perWeek = Math.max(0, Math.min(21, Number(parts[2]) || 0));
    out.push({ name: name.slice(0, 40), match: (parts[1] || '').slice(0, 160), perWeek });
    if (out.length >= 12) break;
  }
  return out;
}

/** 一条赛道匹配：tag: / folder: / path: / title: 前缀，逗号分隔多条取或。 */
function laneMatches(note, match) {
  const spec = String(match || '').trim();
  if (!spec) return true;
  const title = String(note.title || '').toLowerCase();
  const path = String(note.path || '').toLowerCase();
  const folder = String(note.folder || '').toLowerCase();
  const tags = (note.tags || []).map((x) => normTag(x)).filter(Boolean);
  const tokens = spec.split(/[,，;；]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);
  if (!tokens.length) return true;
  return tokens.some((tok) => {
    const m = tok.match(/^(tag|folder|path|title):\s*(.+)$/);
    const kind = m ? m[1] : 'any';
    const val = m ? m[2].trim() : tok;
    if (!val) return false;
    if (kind === 'tag') return tags.some((x) => x === val || x.indexOf(val) >= 0);
    if (kind === 'folder') return folder === val || folder.indexOf(val) >= 0;
    if (kind === 'path') return path.indexOf(val) >= 0;
    if (kind === 'title') return title.indexOf(val) >= 0;
    return title.indexOf(val) >= 0 || path.indexOf(val) >= 0;
  });
}

/** 自定义赛道跑数：命中篇数 / 词数 / 上次动过多久 / 是否欠账。 */
function customLanes(notes, text, nowMs, opts) {
  const specs = parseLanesText(text);
  if (!specs.length) return [];
  const o = opts || {};
  const seriesDays = Math.max(7, Math.min(180, Number(o.seriesDays) || LANE_SERIES_DAYS));
  const now = nowMs || Date.now();
  const today = startOfDay(new Date(now));
  const todayMs = today.getTime();
  const nowKey = dayKeyOf(todayMs);
  const weekStartKey = dayKeyOf(todayMs - 6 * 86400000);
  return specs.map((spec) => {
    let words = 0;
    let count = 0;
    let lastAt = 0;
    let lastTitle = '';
    let lastPath = '';
    // 逐日命中：状态文案和横条必须用同一份，不然两边说法会打架
    const hits = Object.create(null);
    for (const note of notes || []) {
      if (!note) continue;
      if (!laneMatches(note, spec.match)) continue;
      const at = note.mtimeMs || note.createdMs || 0;
      if (at) {
        const k = dayKeyOf(at);
        hits[k] = (hits[k] || 0) + 1;
      }
      count += 1;
      words += note.words || 0;
      if (at > lastAt) {
        lastAt = at;
        lastTitle = note.title;
        lastPath = note.path;
      }
    }
    const daysAgo = lastAt ? Math.floor((now - lastAt) / 86400000) : -1;
    // 安静天数用「整天数」而不是毫秒除：跨夏令时会出现 23/25 小时的日间隔
    const quietDays = lastAt ? Math.round((todayMs - startOfDay(new Date(lastAt)).getTime()) / 86400000) : -1;
    let weekCount = 0;
    let activeDays = 0;
    for (const k of Object.keys(hits)) {
      activeDays += 1;
      if (k >= weekStartKey && k <= nowKey) weekCount += 1;
    }
    // 左旧右新铺满 seriesDays 格，只发命中的那几格，其余交给 UI 当空位
    const series = [];
    for (let i = seriesDays - 1; i >= 0; i -= 1) {
      const k = dayKeyOf(todayMs - i * 86400000);
      if (hits[k]) series.push({ day: seriesDays - 1 - i, key: k, n: hits[k] });
    }
    // 「每周几次」换算成允许的空档天数；0 表示只看上次动过几天前，不算欠账
    const gapDays = spec.perWeek > 0 ? Math.max(1, Math.round(7 / spec.perWeek)) : 0;
    return {
      name: spec.name,
      match: spec.match,
      perWeek: spec.perWeek,
      notes: count,
      words,
      daysAgo,
      lastKey: lastAt ? dayKeyOf(lastAt) : '',
      lastTitle,
      lastPath,
      gapDays,
      behind: Boolean(gapDays && (daysAgo < 0 || daysAgo > gapDays)),
      weekCount,
      activeDays,
      quietDays,
      seriesDays,
      series,
    };
  });
}

/**
 * 一条线「隔几天算一次」的间隔（可以是半天，所以不取整）。
 * 状态列和提醒卡必须调同一个函数，不然会出现「安静了 3 天」和「还正常」同时出现。
 */
function laneGapDays(perWeek) {
  const per = Number(perWeek) || 0;
  if (per <= 0) return 7;
  return Math.max(0.5, 7 / per);
}

/** 一条线的一句话状态：只说频率，不打分、不判好坏。kind 给 UI 决定颜色。 */
function laneStatus(item) {
  const it = item || {};
  const per = Number(it.perWeek) || 0;
  const quiet = typeof it.quietDays === 'number' ? it.quietDays : -1;
  if (quiet < 0) return { text: '还没有记录', kind: 'none' };
  if (per > 0) {
    const wk = Number(it.weekCount) || 0;
    if (wk >= per) return { text: '本周 ' + wk + ' 次 · 正好', kind: 'ok' };
    if (quiet >= laneGapDays(per) * 2) return { text: '本周 ' + wk + ' / ' + per + ' 次 · 安静了 ' + quiet + ' 天', kind: 'warn' };
    return { text: '本周 ' + wk + ' / ' + per + ' 次', kind: 'idle' };
  }
  if (quiet === 0) return { text: '今天动过', kind: 'ok' };
  return { text: quiet + ' 天前', kind: quiet >= 14 ? 'warn' : 'idle' };
}

/**
 * 挑一条最该被提一句的线：超过自己的节奏、且安静最久的那条。
 * 没设节奏的线门槛更高（14 天），否则「顺手记一笔」的线会天天报警。
 */
function laneAdvice(items) {
  let best = null;
  let bestScore = -1;
  for (const it of items || []) {
    if (!it || typeof it.quietDays !== 'number' || it.quietDays < 0) continue;
    const per = Number(it.perWeek) || 0;
    let score;
    if (per > 0) {
      const gap = laneGapDays(per);
      if (it.quietDays < gap * 2) continue;
      score = it.quietDays / gap;
    } else {
      if (it.quietDays < 14) continue;
      score = it.quietDays / 14;
    }
    if (score > bestScore) {
      bestScore = score;
      best = it;
    }
  }
  if (!best) return null;
  const per = Number(best.perWeek) || 0;
  let text = '「' + best.name + '」这条线安静了 ' + best.quietDays + ' 天';
  text += per > 0 ? '，你自己的节奏是每周 ' + per + ' 次。' : '，你还没给它定过节奏。';
  if (best.lastTitle) {
    const tt = String(best.lastTitle);
    const shown = tt.length > 18 ? tt.slice(0, 18) + '…' : tt;
    text += '最后一次是 ' + best.lastKey + '，那篇叫《' + shown + '》。';
  }
  else text += '还没有动过的记录。';
  return { name: best.name, text, path: best.lastPath || '', lastKey: best.lastKey || '', quietDays: best.quietDays };
}

/** 目录名/标签名常带序号前缀和文件名式分隔，直接念不通，去掉再当「你在意的事」。 */
function lanePretty(name) {
  let text = String(name || '').trim();
  text = text.replace(/^[0-9]{1,2}\s*[._\-、]\s*/, '');
  text = text.replace(/[_-]+/g, ' ');
  return text.trim() || String(name || '');
}

/**
 * 没配过赛道时给一组起点：先给目录（一个人把生活分成哪几块，通常写在目录名里），
 * 目录不够再补标签。只在一条赛道都没有时用，别拿它覆盖用户自己写的。
 */
function suggestLanes(notes, limit) {
  const max = Math.max(1, Math.min(12, Number(limit) || 6));
  const folderCount = Object.create(null);
  const tagCount = Object.create(null);
  for (const note of notes || []) {
    if (!note) continue;
    const folder = String(note.folder || '').replace(/\\/g, '/');
    if (folder) folderCount[folder] = (folderCount[folder] || 0) + 1;
    for (const tag of note.tags || []) {
      const t = normTag(tag);
      if (t) tagCount[t] = (tagCount[t] || 0) + 1;
    }
  }
  const out = [];
  for (const f of Object.keys(folderCount).sort((a, b) => folderCount[b] - folderCount[a])) {
    if (out.length >= max) break;
    if (folderCount[f] < 3) continue;
    out.push({ name: lanePretty(f.split('/').pop()), match: 'folder:' + f, perWeek: 0, notes: folderCount[f] });
  }
  for (const tg of Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a])) {
    if (out.length >= max) break;
    if (tagCount[tg] < 2) continue;
    out.push({ name: lanePretty(tg), match: 'tag:' + tg, perWeek: 0, notes: tagCount[tg] });
  }
  return out;
}

/** 扫描一次，供新路由复用（失败交给外层 catch）。 */
async function currentNotes(force) {
  const v = resolveVault();
  if (!v.path || !existsSync(v.path)) return null;
  const scanned = await scanVault(v.path, Boolean(force));
  return { vaultPath: v.path, notes: scanned.notes, daily: buildDaily(scanned.notes) };
}

function stampText(ms) {
  const d = new Date(ms || Date.now());
  return dayKeyOf(d.getTime()) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

/** CSV：和 Obsidian 端同表头，Excel 直接可读。 */
function exportCsv(daily) {
  const keys = Object.keys(daily || {}).filter((k) => Boolean(parseKey(k))).sort();
  const lines = ['date,score,words,notes,links,revisions'];
  for (const key of keys) {
    const d = daily[key] || {};
    lines.push([key, scoreOf(d), d.words || 0, d.notes || 0, d.links || 0, d.revisions || 0].join(','));
  }
  return '\ufeff' + lines.join('\n') + '\n';
}

/** 速记导出：一行一条，能直接粘回任何 Markdown。 */
function exportMemos(memos) {
  const list = Array.isArray(memos) ? memos : [];
  const lines = ['# Pulsewright 速记导出', '', '导出时间 ' + stampText(Date.now()), '', '共 ' + list.length + ' 条', ''];
  for (const m of list) {
    lines.push('- ' + stampText(Number(m.at) || Date.now()) + ' ' + String(m.text || '').replace(/\s*\n+\s*/g, ' '));
  }
  return lines.join('\n') + '\n';
}

/** 全量备份：库路径 + 速记，换机器还能接着用。 */
function exportBackup(vaultPath, memos, nowMs, opts) {
  const o = opts || {};
  const payload = {
    app: 'pulsewright',
    version: '1.2.0',
    at: nowMs || Date.now(),
    vault: { path: vaultPath || '' },
    memos: o.includeMemos === true ? (Array.isArray(memos) ? memos : []) : [],
    omitted: [],
  };
  if (o.includeMemos !== true) payload.omitted.push('memos');
  if (o.includeSettings === true) {
    payload.settings = ACTIVE_SETTINGS;
  } else {
    payload.omitted.push('settings');
  }
  return JSON.stringify(payload, null, 2) + '\n';
}

/** 年报：12 个月分数 + 最佳一天/月/星期 + 库里的事实。 */
/** 这一周的周报文字：一周七天的字数 + 合计 + 本周最厚的一篇。 */
function weeklyMarkdown(notes, daily, nowMs) {
  const now = nowMs || Date.now();
  const today = startOfDay(new Date(now));
  const lines = [];
  const monday = mondayOf(now);
  const label = dayKeyShort(monday.getTime()) + '–' + dayKeyShort(monday.getTime() + 6 * 86400000);
  let sum = 0;
  let active = 0;
  const rows = [];
  for (let i = 0; i < 7; i += 1) {
    const ms = monday.getTime() + i * 86400000;
    const k = dayKeyOf(ms);
    const d = daily[k];
    const words = d ? d.words : 0;
    const notesInDay = d ? d.notes : 0;
    sum += words;
    if (scoreOf(d) > 0) active += 1;
    const wd = new Date(ms).getDay();
    const name = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][wd];
    rows.push({ key: k, name, words, notes: notesInDay, future: ms > today.getTime() });
  }
  lines.push('# 这一周 · ' + label);
  lines.push('');
  for (const r of rows) {
    if (r.future) continue;
    lines.push('- ' + r.name + ' ' + dayKeyShort(Date.parse(r.key + 'T00:00:00')) + '：' + r.words + ' 词 / ' + r.notes + ' 篇');
  }
  lines.push('');
  lines.push('合计 ' + sum + ' 词，动了 ' + active + ' 天。');
  // 本周写得最厚的一篇
  let best = null;
  for (const n of notes) {
    if (!n || !n.words) continue;
    const ms = Math.max(n.createdMs, n.mtimeMs);
    if (ms < monday.getTime() || ms > monday.getTime() + 7 * 86400000) continue;
    if (!best || n.words > best.words) best = n;
  }
  if (best) lines.push('最厚的一篇是《' + best.title + '》，' + best.words + ' 词。');
  lines.push('');
  lines.push('—— pulsewright');
  return lines.join('\n');
}

/**
 * 一周复盘：offset=0 是本周，-1 上一周。返回 label / 四格对比 / Markdown。
 * 过去周把「今天」推到周日，否则周五到周日会被当成未来裁掉。
 */
function weekReport(notes, daily, offset, nowMs) {
  const now = nowMs || Date.now();
  const off = Math.max(-260, Math.min(0, Math.round(Number(offset) || 0)));
  const start = mondayOf(now).getTime() + off * 7 * 86400000;
  const anchor = off === 0 ? now : start + 6 * 86400000;
  const cur = weekSpan(daily, start);
  const prev = weekSpan(daily, start - 7 * 86400000);
  const pct = (a, b) => {
    if (!b) return a > 0 ? 100 : 0;
    return Math.round(((a - b) / b) * 100);
  };
  return {
    offset: off,
    start: dayKeyOf(start),
    end: dayKeyOf(start + 6 * 86400000),
    label: dayKeyShort(start) + '–' + dayKeyShort(start + 6 * 86400000),
    days: (() => {
      const out = [];
      for (let i = 0; i < 7; i += 1) {
        const k = dayKeyOf(start + i * 86400000);
        const d = daily[k] || {};
        out.push({ key: k, score: scoreOf(d), words: d.words || 0, notes: d.notes || 0 });
      }
      return out;
    })(),
    now: cur,
    prev,
    delta: {
      words: pct(cur.words, prev.words),
      notes: pct(cur.notes, prev.notes),
      links: pct(cur.links, prev.links),
      active: pct(cur.active, prev.active),
    },
    markdown: weeklyMarkdown(notes, daily, anchor),
  };
}

function exportYearReport(notes, daily, year, nowMs) {
  const y = Number(year) || new Date(nowMs || Date.now()).getFullYear();
  const months = new Map();
  const weekday = [0, 0, 0, 0, 0, 0, 0];
  let totalWords = 0;
  let totalNotes = 0;
  let activeDays = 0;
  let bestDay = null;
  for (const key of Object.keys(daily || {})) {
    const dt = parseKey(key);
    if (!dt || dt.getFullYear() !== y) continue;
    const d = daily[key] || {};
    const sc = scoreOf(d);
    const m = dt.getMonth() + 1;
    const cur = months.get(m) || { m, words: 0, notes: 0, links: 0, active: 0, score: 0 };
    cur.words += d.words || 0;
    cur.notes += d.notes || 0;
    cur.links += d.links || 0;
    cur.score += sc;
    if (sc > 0) cur.active += 1;
    months.set(m, cur);
    totalWords += d.words || 0;
    totalNotes += d.notes || 0;
    if (sc > 0) {
      activeDays += 1;
      weekday[(dt.getDay() + 6) % 7] += sc;
    }
    if (!bestDay || sc > bestDay.score) bestDay = { key, score: sc, words: d.words || 0 };
  }
  const WEEK = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  let bestMonth = null;
  let bestWeekday = null;
  const rows = [];
  for (let m = 1; m <= 12; m += 1) {
    const cur = months.get(m) || { m, words: 0, notes: 0, links: 0, active: 0, score: 0 };
    if (!bestMonth || cur.score > bestMonth.score) bestMonth = { score: cur.score, m };
    rows.push('| ' + m + ' | ' + cur.words + ' | ' + cur.notes + ' | ' + cur.links + ' | ' + cur.active + ' | ' + cur.score + ' |');
  }
  for (let i = 0; i < 7; i += 1) {
    if (!bestWeekday || weekday[i] > bestWeekday.score) bestWeekday = { score: weekday[i], label: WEEK[i] };
  }
  let longest = null;
  for (const note of notes || []) {
    if (!note || !(note.words > 0)) continue;
    if (!longest || note.words > longest.words) longest = { title: note.title, words: note.words };
  }
  const lines = [];
  lines.push('# Pulsewright ' + y + ' 年报', '');
  lines.push('- 总计：' + totalWords + ' 词 / ' + totalNotes + ' 篇新建 / ' + activeDays + ' 个活跃天');
  lines.push('- 最佳一天：' + (bestDay ? bestDay.key + '（' + bestDay.score + ' 分，' + bestDay.words + ' 词）' : '没有记录'));
  lines.push('- 最佳月份：' + (bestMonth && bestMonth.score ? bestMonth.m + ' 月（合计 ' + bestMonth.score + ' 分）' : '没有记录'));
  lines.push('- 最佳星期：' + (bestWeekday && bestWeekday.score ? bestWeekday.label : '没有记录'), '');
  lines.push('## 逐月', '');
  lines.push('| 月 | 词数 | 新建 | 链接 | 活跃天 | 分数 |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  for (const row of rows) lines.push(row);
  lines.push('', '## 库里的事实', '');
  lines.push('- 笔记 ' + (notes || []).length + ' 篇');
  if (longest) lines.push('- 最长一篇：《' + longest.title + '》' + longest.words + ' 词');
  lines.push('', '导出时间 ' + stampText(Date.now()), '');
  return lines.join('\n');
}

/** 笔记地图导出：目录 / 断链 / 孤儿 / 久未更新。 */
function exportMapReport(notes, map, stale, nowMs) {
  const m = map || {};
  const tot = m.totals || {};
  const lines = ['# Pulsewright 笔记地图', '', '导出时间 ' + stampText(nowMs || Date.now()), ''];
  lines.push('笔记 ' + (notes || []).length + ' 篇 · 孤儿 ' + (tot.orphans || 0) + ' 篇 · 断链目标 ' + (tot.breaks || 0) + ' 个');
  lines.push('', '## 目录分布', '');
  if (!(m.dirs || []).length) lines.push('- 无');
  for (const d of m.dirs || []) lines.push('- ' + (d.folder || '(根目录)') + '：' + (d.notes || 0) + ' 篇 / ' + (d.words || 0) + ' 词');
  lines.push('', '## 断链', '');
  if (!(m.breaks || []).length) lines.push('- 无');
  for (const b of m.breaks || []) lines.push('- ' + b.from + ' → [[' + b.to + ']]');
  lines.push('', '## 孤儿笔记', '');
  if (!(m.orphans || []).length) lines.push('- 无');
  for (const o of m.orphans || []) lines.push('- ' + o.title + '（' + (o.words || 0) + ' 词，' + ((o.health && o.health.score) || 0) + ' 分）');
  lines.push('', '## 久未更新', '');
  if (!(stale || []).length) lines.push('- 无');
  for (const s of stale || []) lines.push('- ' + s.title + '（' + s.words + ' 词，' + s.daysAgo + ' 天前）');
  lines.push('');
  return lines.join('\n');
}

function resolveVault() {
  const envPath = process.env.PULSEWRIGHT_VAULT;
  if (envPath && existsSync(envPath)) return { path: resolve(envPath), source: 'env' };
  const cfg = readConfig();
  if (cfg.vaultPath && existsSync(cfg.vaultPath)) return { path: resolve(cfg.vaultPath), source: 'config' };
  for (const cand of DEFAULT_VAULTS) {
    if (existsSync(cand)) return { path: resolve(cand), source: 'default' };
  }
  return { path: cfg.vaultPath ? resolve(cfg.vaultPath) : null, source: 'none' };
}

// ---------------------------------------------------------------- payload

function buildPayload(vaultPath, notes, scanMs, rangeId, nowMs, opts) {
  const daily = (opts && opts.daily) || dailyWithSessions(notes);
  const auto = pickRangeFor(daily, nowMs);
  const wanted = RANGES.includes(String(rangeId)) ? String(rangeId) : null;
  const range = wanted || auto.id;
  const days = rangeWindow(range, daily, nowMs);
  const s = summarize(days);
  const near = nearestActiveDay(daily, nowMs);
  const suspect = bulkImportSuspect(daily);
  const windowKeys = new Set(days.map((d) => d.key));
  const top = notes
    .filter((n) => n.words > 0)
    .sort((a, b) => b.words - a.words)
    .slice(0, TOP_NOTES)
    .map((n) => ({ title: n.title, path: n.path, words: n.words, tag: n.folder }));

  const heat = [];
  const heatEnd = startOfDay(new Date(nowMs || Date.now()));
  for (let i = HEAT_DAYS - 1; i >= 0; i -= 1) {
    const k = dayKeyOf(heatEnd.getTime() - i * 86400000);
    const dd = daily[k];
    const cell = { key: k, score: scoreOf(dd), words: dd ? dd.words : 0 };
    // 只在非零时下发，182 天里 60% 是空格子，全发等于白涨 4K
    if (dd && dd.notes) cell.notes = dd.notes;
    if (dd && dd.links) cell.links = dd.links;
    if (dd && dd.revisions) cell.revisions = dd.revisions;
    heat.push(cell);
  }

  let notice = null;
  if (notes.length === 0) {
    notice = { kind: 'empty-vault', text: '这个库里还没有 Markdown 笔记。' };
  } else if (s.active === 0) {
    notice = { kind: 'empty-range', text: '这个人区间里没有写作记录。', nearest: near };
  } else if (suspect) {
    notice = { kind: 'bulk-import', text: '这段时间几乎都记在 ' + suspect.day + ' 一天里（占 ' + suspect.share + '%），像是整库导入。', nearest: near };
  }

  const folders = new Map();
  for (const n of notes) {
    const key = n.folder || '(根目录)';
    const cur = folders.get(key) || { folder: key, notes: 0, words: 0, last: 0 };
    cur.notes += 1;
    cur.words += n.words;
    if (n.mtimeMs > cur.last) cur.last = n.mtimeMs;
    folders.set(key, cur);
  }
  const dirs = [...folders.values()].sort((a, b) => b.words - a.words).slice(0, 12);

  const recent = notes
    .slice()
    .sort((a, b) => b.mtimeMs - a.mtimeMs)
    .slice(0, 6)
    .map((n) => ({ title: n.title, path: n.path, folder: n.folder, words: n.words, at: n.mtimeMs }));

  // 全库四因子体检只算一次：分布和「最该补的」都从这一份里切，
  // 分开算会把 477 篇的入链表重建两遍
  const allHealth = healthAll(notes, nowMs);

  // 多页签视图：一次扫描算完，供 client 各页签直接取用
  const todayKey = dayKeyOf(nowMs);
  const cachedViews = viewsCache.get(notes);
  let views;
  if (cachedViews && cachedViews.dayKey === todayKey) {
    views = cachedViews.views;
  } else {
    views = {
      today: todayView(notes, daily, nowMs),
      think: thinkView(notes, nowMs),
      lanes: lanes(notes, nowMs, { staleDays: 90 }),
      strata: weekBands(daily, nowMs, 12),
      weeks: weekBands(daily, nowMs, 26),
      // 月相改成按需拉：客户端只在月相页请求 /api/moon，payload 里不再常驻 12 个月（省 ~4.2KB）
      yearAll: yearYears(daily).map((yy) => yearBook(notes, daily, yy)),
      map: vaultMap(notes, 12, nowMs),
      insight: {
        // hours 不再单独下发：客户端把 grid 按列求和即可，省 ~700B
        grid: hourGrid(notes),
        tags: tagTop(notes, 16),
        pairs: tagPairs(notes, 8),
        similar: similarNotes(notes, { limit: 8 }),
        health: allHealth.slice(0, HEALTH_LIST_LIMIT),
        healthStats: healthStatsOf(allHealth),
      },
      milestones: milestones(notes, daily, nowMs),
      // 年份列表与逐年画像一次算完，前端切换年份纯本地，不再回请求
      library: libraryFacts(notes, daily),
      review: pickReview(notes, nowMs),
      echo: echoPicks(notes, nowMs, 3),
      rhythm: rhythm(notes, nowMs, { days: 30 }),
    };
    viewsCache.set(notes, { dayKey: todayKey, views });
  }
  // 自定义赛道跟着 lanesText 走，不跟着 notes 走，所以放在缓存之外重算
  const lanesText = String(readConfig().lanesText || '');
  views.lanesCustom = customLanes(notes, lanesText, nowMs, { seriesDays: LANE_SERIES_DAYS });
  // 状态文案在宿主侧算好，UI 只负责挑颜色：同一份数据两边各算一遍必然打架
  views.laneStates = views.lanesCustom.map((c) => ({ name: c.name, status: laneStatus(c) }));
  views.laneAdvice = laneAdvice(views.lanesCustom);
  // 一条都没有时才给起点，有配置就不干扰
  views.laneSuggest = views.lanesCustom.length ? [] : suggestLanes(notes, 6);
  // 久未更新同样跟着 nowMs 走，不进当日缓存
  views.stale = staleNotes(notes, nowMs, { days: ACTIVE_SETTINGS.staleDays || 90, limit: 12 });

  return {
    ok: true,
    vault: { path: vaultPath, files: notes.length, exists: Boolean(vaultPath && existsSync(vaultPath)) },
    range,
    rangeLabel: RANGE_LABEL[range] || range,
    rangeAuto: !wanted,
    ranges: RANGES.map((id) => ({ id, label: RANGE_LABEL[id] })),
    summary: s,
    compare: weekCompare(daily, nowMs),
    streak: streaks(daily, nowMs),
    top,
    dirs,
    recent,
    days,
    heat,
    notice,
    lanesText,
    settings: ACTIVE_SETTINGS,
    views,
    scan: { ms: scanMs, files: notes.length, at: Date.now(), truncated: false, tooBig: 0, throttled: false },
  };
}

// ---------------------------------------------------------------- demo

const DEMO_TITLES = [
  '肖邦 Op.10 No.1 的触键笔记',
  '巴赫 BWV847 的声部走向',
  '海顿 XVI:50 第一乐章结构',
  '车尔尼 740 No.11 的换指',
  '和声学：终止式的几种收法',
  '中国古代音乐史 复习提纲',
  '曲式分析：奏鸣曲式的展开部',
  '视唱练耳：音程听辨错题',
  '一次演出的后台记录',
  '十一月练琴日志',
  '读书：怎么读一本难书',
  '文献综述的第一版',
  '关于注意力的一点想法',
  '周末在福州',
  '复调写作的几条规矩',
  '明天要做的三件事',
];

const DEMO_TAGS = ['练琴', '分析', '读书', '随笔', '复盘'];

// 示例笔记的正文：写成真的段落，别以标题开头（剥标题的逻辑会把开头的标题吃掉，
// 只剩一个前导标点）。{w} 会被替换成这一篇的字数。
const DEMO_BODY = [
  '第一遍慢练只解决一件事：让手指知道下一个音在哪。速度留到第三遍再说。',
  '展开部真正难的不是转调，是转调之前那两小节怎么把主题动机拆开重排。',
  '把错的地方单独抄成一行，第二天先弹这一行，再回到整段。',
  '这一篇 {w} 词，基本都是当时的草稿，句子没修，留着看思路怎么走的。',
  '读完记三条：作者的问题、他用的证据、我没被说服的地方。',
  '注意力不是靠意志力守住的，是靠把干扰源挪远一点。手机放另一个房间就行。',
  '先把结论写在最上面，再往下补理由。顺序反过来，写到最后自己都不知道要说什么。',
  '复调的规矩只有一条：每一条线单独唱都要好听，合起来才可能好听。',
  '今天的进度比昨天慢，但慢的那部分是手指在重新分工，不算退步。',
  '演出后台最该记的不是紧张，是上台前三十分钟你做了什么让自己稳下来的。',
];

/** Deterministic 90-day sample: same nowMs always yields the same bundle. */
function demoBundle(nowMs) {
  const now = Number(nowMs) || Date.now();
  const today = startOfDay(new Date(now));
  const notes = [];
  const daily = Object.create(null);
  for (let i = 0; i < 90; i++) {
    if (i === 12 || i === 33 || i === 58) continue;
    const dayMs = today.getTime() - (89 - i) * 86400000;
    const d = new Date(dayMs);
    const key = dayKeyOf(dayMs);
    const wob = ((i * 37 + 11) % 29) / 29;
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    const words = Math.round((weekend ? 0.42 : 1) * (150 + 780 * wob));
    if (words < 60) continue;
    const links = Math.round(wob * 3);
    daily[key] = {
      words,
      notes: wob > 0.78 ? 1 : 0,
      links,
      revisions: 1 + ((i * 3) % 4),
      focusSec: Math.round(words / 11 + 120 * wob),
      timeQuality: 'measured',
    };
  }
  // 笔记是独立的一批：16 篇散在 90 天里，跟日数据解耦，
  // 否则周末低于阈值的日子被跳过，篇数会跟着抖动。
  for (let i = 0; i < DEMO_TITLES.length; i++) {
    const title = DEMO_TITLES[i];
    const createdMs = today.getTime() - (i * 5 + 2) * 86400000 + 9 * 3600000;
    const words = 180 + ((i * 137) % 900);
    const links = i % 4;
    const note = {
      path: '示例/' + title + '.md',
      title,
      words,
      wordsRaw: words,
      cjk: words,
      links,
      linkTargets: [DEMO_TITLES[(i + 1) % DEMO_TITLES.length], DEMO_TITLES[(i + 3) % DEMO_TITLES.length]],
      bytes: words * 3,
      createdMs,
      mtimeMs: createdMs + 3600000,
      tags: [DEMO_TAGS[i % DEMO_TAGS.length]],
      folder: '示例',
    };
    Object.defineProperty(note, 'body', {
      value: DEMO_BODY[i % DEMO_BODY.length].replace('{w}', String(words)),
      enumerable: false,
      configurable: true,
      writable: true,
    });
    notes.push(note);
  }
  notes[notes.length - 1].linkTargets.push('不存在的笔记');
  return { notes, daily };
}

function demoPayload(rangeId, nowMs) {
  const bundle = demoBundle(nowMs);
  const payload = buildPayload(null, bundle.notes, 0, rangeId, nowMs, { daily: bundle.daily });
  payload.demo = true;
  payload.vault = { path: '', files: bundle.notes.length, exists: false, source: 'demo' };
  payload.scan = { ms: 0, files: bundle.notes.length, at: Date.now(), truncated: false, tooBig: 0, throttled: false };
  return payload;
}

async function getPulse(rangeId, force, nowMs, hard) {
  loadSettings();
  if (readConfig().demo) return demoPayload(rangeId, nowMs);
  const v = resolveVault();
  if (!v.path || !existsSync(v.path)) {
    return {
      ok: false,
      error: 'vault-missing',
      message: '没有找到 Obsidian 库目录。请在面板里填写库路径。',
      vault: { path: v.path, exists: false, files: 0, source: v.source },
      ranges: RANGES.map((id) => ({ id, label: RANGE_LABEL[id] })),
    };
  }
  let scanned;
  try {
    scanned = await scanVault(v.path, Boolean(force), Boolean(hard));
  } catch (err) {
    console.error('[pulsewright] scan failed:', err && err.stack ? err.stack : err);
    return { ok: false, error: 'scan-failed', message: '扫描笔记时出错，请检查库目录是否可读。', vault: { path: v.path, exists: true, files: 0, source: v.source } };
  }
  const payload = buildPayload(v.path, scanned.notes, scanned.scanMs, rangeId, nowMs);
  payload.vault.source = v.source;
  payload.scan.files = scanned.files;
  payload.scan.truncated = Boolean(scanned.truncated);
  payload.scan.tooBig = Number(scanned.tooBig) || 0;
  payload.scan.throttled = Boolean(scanned.throttled);
  return payload;
}

// ---------------------------------------------------------------- HTTP

function isLoopback(addr) {
  if (!addr) return false;
  return addr === '127.0.0.1' || addr === '::1' || addr.startsWith('::ffff:127.');
}

/**
 * 本地路由的自检。
 *
 * 早先这里第一行就把 loopback 放行了，但**浏览器里任意网页发起的请求，源地址同样是
 * 127.0.0.1**——所以那道 Origin 比对根本没机会跑到，等于没校验。现在收口成：
 *   - 显式跨站（Sec-Fetch-Site: cross-site）一律拒；
 *   - 只要带了 Origin，就必须与 Host 同源；
 *   - 只有「本机直连且不带 Origin」（curl、本机脚本、宿主自己）才走快通道。
 * 宿主侧还有 connection.requestRejection 兜一层，见 apply()。
 */
function isTrustedRequest(req) {
  try {
    const host = req.headers.host;
    const origin = req.headers.origin;
    const site = req.headers['sec-fetch-site'];
    if (site === 'cross-site') return false;
    if (origin) {
      if (!host) return false;
      return new URL(origin).host === host;
    }
    return isLoopback(req.socket && req.socket.remoteAddress);
  } catch (err) {
    return false;
  }
}

/**
 * 宿主准入探针。apply() 里挂上 connection 后，这里会拿到 requestRejection，
 * 让「已登录浏览器之外的一切」在进入路由前就被判 401/403。
 */
let hostRejection = null;

function rejectUntrusted(req, res) {
  let code;
  if (hostRejection) {
    code = hostRejection(req);
  }
  if (code === undefined && !isTrustedRequest(req)) code = 403;
  if (code === undefined) return false;
  res.statusCode = code;
  res.end();
  return true;
}

const WRITE_DIR = 'Pulsewright';

/** 当前生效的写入子目录（设置项 dataFolder，非法值已由 cleanFolderName 兜回默认） */
function writeDirName() {
  return (ACTIVE_SETTINGS && ACTIVE_SETTINGS.dataFolder) || WRITE_DIR;
}

/** 把一份 Markdown 写进库里的 Pulsewright/ 目录，返回相对路径。只允许这个目录。 */
// 在库根建一个空笔记。名字只用「未命名-日期-时间」，不替用户决定主题；
// 同名已存在就加序号，绝不覆盖。
function createNote(vaultPath, nowMs) {
  const root = resolve(vaultPath);
  const d = new Date(nowMs || Date.now());
  const stamp = dayKeyOf(d.getTime()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes());
  let name = '未命名-' + stamp + '.md';
  let full = join(root, name);
  let i = 2;
  while (existsSync(full)) {
    name = '未命名-' + stamp + '-' + i + '.md';
    full = join(root, name);
    i += 1;
    if (i > 99) throw new Error('too many notes');
  }
  writeFileSync(full, '', 'utf8');
  return name;
}

function writeIntoVault(vaultPath, fileName, text) {
  const root = resolve(vaultPath);
  const dir = resolve(root, writeDirName());
  if (dir !== root && !dir.startsWith(root + sep)) throw new Error('outside vault');
  const safe = String(fileName || '').replace(/[\\/:*?"<>|]/g, '-').replace(/^\.+/, '').slice(0, 120);
  if (!safe.trim() || safe.trim() === '-') throw new Error('bad name');
  const clean = safe.trim();
  mkdirSync(dir, { recursive: true });
  const full = resolve(dir, clean);
  if (!full.startsWith(dir + sep)) throw new Error('outside vault');
  writeFileSync(full, String(text || ''), 'utf8');
  return writeDirName() + '/' + clean;
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolvePromise, rejectPromise) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 64 * 1024) {
        rejectPromise(new Error('body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolvePromise(Buffer.concat(chunks).toString('utf8')));
    req.on('error', rejectPromise);
  });
}

async function handleRequest(req, res) {
  if (rejectUntrusted(req, res)) return;
  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch (err) {
    sendJson(res, 400, { error: 'bad url' });
    return;
  }
  const path = url.pathname.startsWith(ROUTE_PREFIX) ? url.pathname.slice(ROUTE_PREFIX.length) : url.pathname;

  try {
    if (path === '/api/settings' && req.method === 'GET') {
      sendJson(res, 200, { ok: true, settings: loadSettings(), defaults: DEFAULT_SETTINGS });
      return;
    }
    if (path === '/api/settings' && req.method === 'POST') {
      const body = await readBody(req);
      let parsed = {};
      try {
        parsed = JSON.parse(body || '{}');
      } catch (err) {
        sendJson(res, 400, { error: 'bad json' });
        return;
      }
      saveSettings(parsed && parsed.settings ? parsed.settings : parsed);
      // 设置会影响扫描与计分，缓存整份作废，下面这次重扫就是用新设置算的
      cache = { vault: null, map: new Map(), scanMs: 0, files: 0, at: 0 };
      sendJson(res, 200, await getPulse('', false, Date.now()));
      return;
    }
    if (path === '/api/scene' && req.method === 'POST') {
      const body = await readBody(req);
      let parsed = {};
      try {
        parsed = JSON.parse(body || '{}');
      } catch (err) {
        sendJson(res, 400, { error: 'bad json' });
        return;
      }
      const want = String((parsed && parsed.scene) || '');
      if (!SCENES.includes(want)) {
        sendJson(res, 400, { ok: false, error: 'bad scene', scenes: SCENES });
        return;
      }
      // 画风不进 settingsKey，所以这里不清 cache：换皮不该让 477 篇重新扫一遍
      saveSettings({ sceneStyle: want });
      sendJson(res, 200, { ok: true, scene: want, settings: ACTIVE_SETTINGS });
      return;
    }
    if (path === '/api/material' && req.method === 'POST') {
      const body = await readBody(req);
      let parsed = {};
      try {
        parsed = JSON.parse(body || '{}');
      } catch (err) {
        sendJson(res, 400, { error: 'bad json' });
        return;
      }
      const want = String((parsed && parsed.material) || '');
      if (!MATERIALS.includes(want)) {
        sendJson(res, 400, { ok: false, error: 'bad material', materials: MATERIALS });
        return;
      }
      saveSettings({ materialStyle: want });
      sendJson(res, 200, { ok: true, material: want, settings: ACTIVE_SETTINGS });
      return;
    }
    if (path === '/api/newnote' && req.method === 'POST') {
    const v = resolveVault();
    if (!v.path || !existsSync(v.path)) {
      sendJson(res, 200, { ok: false, error: 'vault-missing' });
      return;
    }
    try {
      const rel = createNote(v.path, Date.now());
      sendJson(res, 200, { ok: true, path: rel, name: basename(rel) });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: String((e && e.message) || e) });
    }
    return;
  }

  if (path === '/api/demo' && req.method === 'POST') {
    const raw = await readBody(req);
    let want = true;
    try {
      const j = JSON.parse(raw || '{}');
      if (j && typeof j.on === 'boolean') want = j.on;
    } catch (err) {
      want = true;
    }
    writeConfig({ demo: want });
    sendJson(res, 200, { ok: true, demo: want });
    return;
  }

  if (path === '/api/focus' && req.method === 'GET') {
      const sessions = readSessions();
      const key = dayKeyOf(Date.now());
      const list = sessions[key] || [];
      sendJson(res, 200, {
        ok: true,
        day: key,
        sessions: list.length,
        sec: Math.round(sessionSeconds(list)),
        last: list.length ? list[list.length - 1][1] : 0,
        days: Object.keys(sessions).length,
      });
      return;
    }
    if (path === '/api/focus' && req.method === 'POST') {
      const body = await readBody(req);
      let parsed = {};
      try {
        parsed = JSON.parse(body || '{}');
      } catch (err) {
        sendJson(res, 400, { error: 'bad json' });
        return;
      }
      // 面板上的「现在在写」按钮和 fs.watch 走同一条记录路径，不会各算一套
      const at = Number(parsed && parsed.at) > 0 ? Number(parsed.at) : Date.now();
      const list = recordFocus(at);
      sendJson(res, 200, { ok: true, day: dayKeyOf(at), sessions: list.length, sec: Math.round(sessionSeconds(list)) });
      return;
    }
    if (path === '/api/pulse' && req.method === 'GET') {
      const rangeId = url.searchParams.get('range') || '';
      const force = url.searchParams.get('force') === '1';
      sendJson(res, 200, await getPulse(rangeId, force, Date.now()));
      return;
    }
    if (path === '/api/vault' && req.method === 'POST') {
      const body = await readBody(req);
      let parsed = {};
      try {
        parsed = JSON.parse(body || '{}');
      } catch (err) {
        sendJson(res, 400, { error: 'bad json' });
        return;
      }
      const target = typeof parsed.path === 'string' ? parsed.path.trim() : '';
      if (!target) {
        sendJson(res, 400, { error: 'path required' });
        return;
      }
      const abs = resolve(target);
      // 只接受「看起来是 Obsidian 库」的目录：避免被用来枚举任意本地目录的文件名
      let looksLikeVault = false;
      try {
        const st = statSync(abs);
        if (!st.isDirectory()) looksLikeVault = false;
        else if (existsSync(join(abs, '.obsidian'))) looksLikeVault = true;
        else {
          const probe = await walk(abs, abs, [], 0);
          looksLikeVault = probe.some((f) => /\.md$/i.test(f));
        }
      } catch (err) {
        looksLikeVault = false;
      }
      if (!looksLikeVault) {
        // 不回显解析后的绝对路径
        sendJson(res, 400, { error: 'not a vault' });
        return;
      }
      writeConfig({ vaultPath: abs });
      cache = { vault: null, map: new Map(), scanMs: 0, files: 0, at: 0 };
      sendJson(res, 200, await getPulse('', true, Date.now()));
      return;
    }
    if (path === '/api/day' && req.method === 'GET') {
      const key = String(url.searchParams.get('key') || '');
      if (!parseKey(key)) {
        sendJson(res, 400, { error: 'bad key' });
        return;
      }
      const cur = await currentNotes(false);
      if (!cur) {
        sendJson(res, 200, { ok: false, error: 'vault-missing' });
        return;
      }
      sendJson(res, 200, Object.assign({ ok: true }, dayDetail(cur.notes, cur.daily, key, Date.now())));
      return;
    }
    if (path === '/api/search' && req.method === 'GET') {
      const q = String(url.searchParams.get('q') || '').slice(0, 120);
      const limit = Number(url.searchParams.get('limit')) || 30;
      const cur = await currentNotes(false);
      if (!cur) {
        sendJson(res, 200, { ok: false, error: 'vault-missing' });
        return;
      }
      const body = url.searchParams.get('body') !== '0';
      sendJson(res, 200, { ok: true, q, body, hits: searchNotes(cur.notes, q, limit, { body }) });
      return;
    }
    // 轻量探针：客户端每 20 秒问一次「库动过没」。故意不读盘、不扫库，几十字节。
    if (path === '/api/stamp' && req.method === 'GET') {
      const cfg = readConfig();
      sendJson(res, 200, {
        ok: true,
        stamp: cfg.demo ? 0 : VAULT_STAMP,
        demo: !!cfg.demo,
        day: dayKeyOf(Date.now()),
      });
      return;
    }
    if (path === '/api/week' && req.method === 'GET') {
      const off = Number(url.searchParams.get('offset')) || 0;
      const cur = await currentNotes(false);
      if (!cur) {
        sendJson(res, 200, { ok: false, error: 'vault-missing' });
        return;
      }
      sendJson(res, 200, Object.assign({ ok: true }, weekReport(cur.notes, cur.daily, off, Date.now())));
      return;
    }
    if (path === '/api/moon' && req.method === 'GET') {
      const off = Number(url.searchParams.get('offset')) || 0;
      const cur = await currentNotes(false);
      if (!cur) {
        sendJson(res, 200, { ok: false, error: 'vault-missing' });
        return;
      }
      sendJson(res, 200, Object.assign({ ok: true }, moonMonthAt(cur.daily, off, Date.now())));
      return;
    }
    if (path === '/api/snooze' && req.method === 'POST') {
      const body = await readBody(req);
      let parsed = {};
      try {
        parsed = JSON.parse(body || '{}');
      } catch (err) {
        sendJson(res, 400, { error: 'bad json' });
        return;
      }
      const cur2 = readSnooze(Date.now());
      if (parsed && parsed.reset) {
        writeSnooze(Object.create(null));
      } else if (parsed && typeof parsed.path === 'string' && parsed.path) {
        cur2.paths[parsed.path] = 1;
        writeSnooze(cur2.paths);
      }
      const after = readSnooze(Date.now());
      sendJson(res, 200, { ok: true, day: after.day, snoozed: Object.keys(after.paths).length });
      return;
    }
    if (path === '/api/tag' && req.method === 'GET') {
      const tag = String(url.searchParams.get('tag') || '').slice(0, 80);
      const limit = Number(url.searchParams.get('limit')) || 40;
      const cur = await currentNotes(false);
      if (!cur) {
        sendJson(res, 200, { ok: false, error: 'vault-missing' });
        return;
      }
      const list = notesByTag(cur.notes, tag, limit);
      sendJson(res, 200, { ok: true, tag, total: list.length, notes: list });
      return;
    }
    if (path === '/api/lanes' && req.method === 'POST') {
      const body = await readBody(req);
      let parsed = {};
      try {
        parsed = JSON.parse(body || '{}');
      } catch (err) {
        sendJson(res, 400, { error: 'bad json' });
        return;
      }
      const text = typeof parsed.text === 'string' ? parsed.text.slice(0, 4000) : '';
      writeConfig({ lanesText: text });
      sendJson(res, 200, Object.assign({ ok: true }, await getPulse('', false, Date.now())));
      return;
    }
    if (path === '/api/export' && req.method === 'GET') {
      const kind = String(url.searchParams.get('kind') || '');
      const stamp = dayKeyOf(Date.now());
      const cur = await currentNotes(false);
      if (kind !== 'memo' && kind !== 'json' && !cur) {
        sendJson(res, 200, { ok: false, error: 'vault-missing' });
        return;
      }
      let name = '';
      let mime = 'text/plain;charset=utf-8';
      let text = '';
      if (kind === 'csv') {
        name = 'Pulsewright-' + stamp + '.csv';
        mime = 'text/csv;charset=utf-8';
        text = exportCsv(cur.daily);
      } else if (kind === 'json') {
        name = 'Pulsewright-backup-' + stamp + '.json';
        mime = 'application/json;charset=utf-8';
        text = exportBackup(cur ? cur.vaultPath : '', readMemos(), Date.now(), {
          includeMemos: ACTIVE_SETTINGS.includeMemosInBackup === true,
          includeSettings: ACTIVE_SETTINGS.exportIncludeSettings === true,
        });
      } else if (kind === 'memo') {
        name = 'Pulsewright-memo-' + stamp + '.md';
        mime = 'text/markdown;charset=utf-8';
        text = exportMemos(readMemos());
      } else if (kind === 'map') {
        name = 'Pulsewright-map-' + stamp + '.md';
        mime = 'text/markdown;charset=utf-8';
        text = exportMapReport(cur.notes, vaultMap(cur.notes, 12, Date.now()), staleNotes(cur.notes, Date.now(), { days: 90, limit: 30 }));
      } else if (kind === 'week') {
        const off = Math.max(-260, Math.min(0, Number(url.searchParams.get('offset')) || 0));
        const wk = weekReport(cur.notes, cur.daily, off, Date.now());
        name = 'Pulsewright-week-' + wk.start + '.md';
        mime = 'text/markdown;charset=utf-8';
        text = wk.markdown;
      } else if (kind === 'year') {
        const year = Number(url.searchParams.get('year')) || new Date().getFullYear();
        name = 'Pulsewright-' + year + '.md';
        mime = 'text/markdown;charset=utf-8';
        text = exportYearReport(cur.notes, cur.daily, year, Date.now());
      } else {
        sendJson(res, 400, { error: 'bad kind' });
        return;
      }
      sendJson(res, 200, { ok: true, kind, name, mime, text });
      return;
    }
    if (path === '/api/write' && req.method === 'POST') {
      const body = await readBody(req);
      let parsed = {};
      try { parsed = JSON.parse(body || '{}'); } catch (e) { parsed = {}; }
      const kind = String(parsed.kind || '');
      const cur = await currentNotes(false);
      if (!cur) {
        sendJson(res, 200, { ok: false, error: 'vault-missing' });
        return;
      }
      const stamp = dayKeyOf(Date.now());
      let fileName = '';
      let text = '';
      if (kind === 'week') {
        const off = Math.max(-260, Math.min(0, Math.round(Number(parsed.offset) || 0)));
        const wk = weekReport(cur.notes, cur.daily, off, Date.now());
        fileName = '复盘-' + wk.start + '.md';
        text = wk.markdown;
      } else if (kind === 'map') {
        fileName = '笔记地图-' + stamp + '.md';
        text = exportMapReport(cur.notes, vaultMap(cur.notes, 12, Date.now()), staleNotes(cur.notes, Date.now(), { days: 90, limit: 30 }));
      } else if (kind === 'memo') {
        fileName = '速记-' + stamp + '.md';
        text = exportMemos(readMemos());
      } else {
        sendJson(res, 400, { error: 'bad kind' });
        return;
      }
      try {
        const rel = writeIntoVault(cur.vaultPath, fileName, text);
        sendJson(res, 200, { ok: true, kind, path: rel, name: fileName });
      } catch (e) {
        sendJson(res, 500, { ok: false, error: String(e && e.message || e) });
      }
      return;
    }
    if (path === '/api/rescan' && req.method === 'POST') {
      sendJson(res, 200, await getPulse('', true, Date.now()));
      return;
    }
    if (path === '/api/memos' && req.method === 'GET') {
      sendJson(res, 200, { ok: true, memos: readMemos(), cap: MEMO_MAX });
      return;
    }
    if (path === '/api/memos' && req.method === 'POST') {
      const body = await readBody(req);
      let parsed = {};
      try {
        parsed = JSON.parse(body || '{}');
      } catch (err) {
        sendJson(res, 400, { error: 'bad json' });
        return;
      }
      const action = typeof parsed.action === 'string' ? parsed.action : 'add';
      let memos;
      if (action === 'add') memos = addMemo(parsed.text, Date.now());
      else if (action === 'update') memos = updateMemo(parsed.id, parsed.text);
      else if (action === 'delete') memos = removeMemo(parsed.id);
      else {
        sendJson(res, 400, { error: 'bad action' });
        return;
      }
      sendJson(res, 200, { ok: true, memos, cap: MEMO_MAX });
      return;
    }
    // ---- AI（3.0.0）：自带 key，OpenAI 兼容；key 只在服务端，不出现在任何 payload 里
    if (path === '/api/ai' && req.method === 'GET') {
      sendJson(res, 200, { ok: true, ai: aiPublicConfig() });
      return;
    }
    if (path === '/api/ai' && req.method === 'POST') {
      let parsed = {};
      try { parsed = JSON.parse((await readBody(req)) || '{}'); } catch (err) {
        sendJson(res, 400, { error: 'bad json' });
        return;
      }
      sendJson(res, 200, { ok: true, ai: aiSaveConfig(parsed) });
      return;
    }
    if (path === '/api/ai/test' && req.method === 'POST') {
      const t0 = Date.now();
      try {
        const r = await aiChat([
          { role: 'system', content: '这是一个连通性测试。只回复四个字：连接正常' },
          { role: 'user', content: 'ping' },
        ], { maxTokens: 24, temperature: 0, timeoutMs: 25000 });
        sendJson(res, 200, { ok: true, ms: Date.now() - t0, model: r.model, reply: r.text.slice(0, 60) });
      } catch (err) {
        sendJson(res, 200, { ok: false, error: String((err && err.message) || err), code: (err && err.code) || 'ai-error' });
      }
      return;
    }
    if (path === '/api/ai/review' && req.method === 'POST') {
      let parsed = {};
      try { parsed = JSON.parse((await readBody(req)) || '{}'); } catch (err) { parsed = {}; }
      const cur = await currentNotes(false);
      if (!cur) { sendJson(res, 200, { ok: false, error: 'vault-missing' }); return; }
      const period = parsed.period === 'month' ? 'month' : 'week';
      const tone = ['plain', 'coach', 'sharp'].includes(parsed.tone) ? parsed.tone : 'plain';
      const ctxText = buildAiContext(cur.notes, cur.daily, Date.now(), { period, withTitles: parsed.withTitles !== false });
      try {
        const r = await aiChat([
          { role: 'system', content: aiReviewSystem(tone) },
          { role: 'user', content: ctxText },
        ], { maxTokens: 900, temperature: 0.6 });
        sendJson(res, 200, { ok: true, text: r.text, model: r.model, usage: r.usage, period, tone, chars: ctxText.length });
      } catch (err) {
        sendJson(res, 200, { ok: false, error: String((err && err.message) || err), code: (err && err.code) || 'ai-error' });
      }
      return;
    }
    if (path === '/api/ai/questions' && req.method === 'POST') {
      let parsed = {};
      try { parsed = JSON.parse((await readBody(req)) || '{}'); } catch (err) { parsed = {}; }
      const cur = await currentNotes(false);
      if (!cur) { sendJson(res, 200, { ok: false, error: 'vault-missing' }); return; }
      const ctxText = buildAiContext(cur.notes, cur.daily, Date.now(), { period: 'week', withTitles: parsed.withTitles !== false });
      try {
        const r = await aiChat([
          { role: 'system', content: aiQuestionsSystem() },
          { role: 'user', content: ctxText },
        ], { maxTokens: 400, temperature: 0.8 });
        sendJson(res, 200, { ok: true, questions: parseAiQuestions(r.text), text: r.text, model: r.model });
      } catch (err) {
        sendJson(res, 200, { ok: false, error: String((err && err.message) || err), code: (err && err.code) || 'ai-error' });
      }
      return;
    }
    if (path === '/api/ai/save' && req.method === 'POST') {
      let parsed = {};
      try { parsed = JSON.parse((await readBody(req)) || '{}'); } catch (err) { parsed = {}; }
      const text = String(parsed.text || '').trim();
      if (!text) { sendJson(res, 400, { error: 'empty text' }); return; }
      const cur = await currentNotes(false);
      if (!cur) { sendJson(res, 200, { ok: false, error: 'vault-missing' }); return; }
      const now = Date.now();
      const d = new Date(now);
      const stamp = dayKeyOf(now) + '-' + pad2(d.getHours()) + pad2(d.getMinutes());
      const title = String(parsed.title || '').trim().slice(0, 40) || ('AI 复盘 ' + dayKeyOf(now));
      const md = '# ' + title + '\n\n> Pulsewright · AI 复盘 · ' + stampText(now) + (parsed.model ? ' · ' + String(parsed.model).slice(0, 60) : '') + '\n\n' + text + '\n';
      try {
        const rel = writeIntoVault(cur.vaultPath, 'AI复盘-' + stamp + '.md', md);
        sendJson(res, 200, { ok: true, path: rel });
      } catch (e) {
        sendJson(res, 500, { ok: false, error: String((e && e.message) || e) });
      }
      return;
    }
    sendJson(res, 404, { error: 'not found' });
  } catch (err) {
    // 原始错误只写服务端日志，不回传给调用方（可能含绝对路径）
    console.error('[pulsewright] request failed:', err && err.stack ? err.stack : err);
    sendJson(res, 500, { error: 'internal', message: '服务器内部错误。' });
  }
}

// ---------------------------------------------------------------- agent tools

function fmtRange(p) {
  const lines = [];
  // 只给库名，不给完整路径：这段文本会进模型上下文
  const vaultName = p.vault && p.vault.path ? basename(p.vault.path) : '（未配置库）';
  lines.push('知识脉冲 · ' + vaultName + ' · ' + p.rangeLabel);
  lines.push(
    '写作均分 ' + p.summary.score + '，活跃 ' + p.summary.active + '/' + p.summary.days + ' 天，' + p.summary.words + ' 词，' + p.summary.notes + ' 篇新建，' + p.summary.links + ' 条链接。',
  );
  lines.push('最佳一天 ' + (p.summary.bestKey || '—') + '（' + p.summary.best + ' 分）；连续 ' + p.streak.current + ' 天，最长 ' + p.streak.best + (p.streak.bestKey ? '（' + p.streak.bestKey + '）' : '') + '。');
  lines.push('本周（' + p.compare.label + '）' + p.compare.now.words + ' 词 / 活跃 ' + p.compare.now.active + ' 天，上周 ' + p.compare.prev.words + ' 词，词量变化 ' + p.compare.deltaWords + '%。');
  if (p.notice) lines.push('提示：' + p.notice.text);
  if (p.top.length) {
    lines.push('最厚重的笔记：');
    for (const n of p.top.slice(0, 5)) lines.push('  · ' + n.title + '（' + n.words + ' 词）');
  }
  lines.push('扫描 ' + p.scan.files + ' 篇 / ' + p.scan.ms + ' ms。');
  return lines.join('\n');
}

function createPulseTool() {
  return {
    name: 'writing_pulse',
    description:
      '读取本地 Obsidian 库（只读，不修改任何笔记）的知识脉冲：区间写作均分、活跃天数、词数、新建篇数、链接数、连续天数、本周与上周对比、最厚重的笔记。不了解用户当前写作状态时用它。',
    parameters: {
      type: 'object',
      properties: {
        range: { type: 'string', description: '区间：7 / 30 / 90 / 365 / all，默认按最近活跃日自动选择' },
        force: { type: 'boolean', description: '是否强制重新扫描全部文件（默认用增量缓存）' },
      },
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object' },
      render(args, value) {
        return [{ type: 'text', text: fmtRange(value) }];
      },
    },
    async execute(args) {
      const a = args || {};
      const p = await getPulse(a.range ? String(a.range) : '', Boolean(a.force), Date.now());
      return p;
    },
  };
}

function createDayTool() {
  return {
    name: 'writing_pulse_day',
    description: '读取本地 Obsidian 库某一天的写作明细：词数、新建篇数、链接、修订、得分，以及当天创建且最厚重的笔记。date 为 YYYY-MM-DD，默认今天。',
    parameters: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'YYYY-MM-DD，默认今天' },
      },
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object' },
      render(args, value) {
        const lines = [];
        lines.push(value.date + '：' + value.words + ' 词 / ' + value.notes + ' 篇 / ' + value.links + ' 链接 / ' + value.revisions + ' 次修订，得分 ' + value.score + '。');
        if (!value.notes_in_day.length) lines.push('这一天没有新建笔记。');
        for (const n of value.notes_in_day) lines.push('  · ' + n.title + '（' + n.words + ' 词）');
        return lines.join('\n');
      },
    },
    async execute(args) {
      const a = args || {};
      const key = parseDateStr(a.date) ? String(a.date) : dayKeyOf(Date.now());
      const v = resolveVault();
      if (!v.path || !existsSync(v.path)) throw new Error('没有配置 Obsidian 库路径');
      const scanned = await scanVault(v.path, false);
      const daily = dailyWithSessions(scanned.notes);
      const d = daily[key] || { words: 0, notes: 0, links: 0, revisions: 0 };
      const inDay = scanned.notes
        .filter((n) => dayKeyOf(n.createdMs) === key)
        .sort((x, y) => y.words - x.words)
        .slice(0, 12)
        .map((n) => ({ title: n.title, path: n.path, words: n.words }));
      return { date: key, words: d.words, notes: d.notes, links: d.links, revisions: d.revisions, score: scoreOf(d), notes_in_day: inDay };
    },
  };
}

// 找笔记：标题 > 标签/路径 > 正文。正文命中会给一段上下文，模型据此判断要不要展开读。
function fmtSearch(value) {
  const lines = [];
  lines.push('找「' + value.query + '」· ' + value.total + ' 条' + (value.truncated ? '（只列前 ' + value.notes.length + ' 条）' : ''));
  if (!value.notes.length) {
    lines.push('没有匹配的笔记。');
    return lines.join('\n');
  }
  for (const n of value.notes) {
    const bits = [n.words + ' 词'];
    if (n.folder) bits.push(n.folder);
    if (n.where && n.where !== 'body') bits.push(n.where === 'title' ? '标题命中' : n.where === 'tag' ? '标签命中' : '路径命中');
    lines.push('  · ' + n.title + '（' + bits.join(' / ') + '）');
    if (n.snippet) lines.push('      ' + n.snippet + (n.hits > 1 ? '（' + n.hits + ' 处）' : ''));
  }
  lines.push('路径（相对库根）：');
  for (const n of value.notes) lines.push('  ' + n.path);
  return lines.join('\n');
}

function createSearchTool() {
  return {
    name: 'writing_pulse_search',
    description:
      '在本地 Obsidian 库里找笔记（只读）：按标题、标签、路径、正文匹配，正文命中会带一段上下文。用户问「我哪篇写过 X」「有没有关于 X 的笔记」时用它。',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '要找的词，不区分大小写' },
        limit: { type: 'number', description: '最多几条，默认 12，上限 40' },
        body: { type: 'boolean', description: '是否搜正文（默认 true）；只要标题/标签命中时设 false 更快' },
      },
      required: ['query'],
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object' },
      render(args, value) {
        return [{ type: 'text', text: fmtSearch(value) }];
      },
    },
    async execute(args) {
      const a = args || {};
      const query = String(a.query || '').trim();
      if (!query) throw new Error('query 不能为空');
      const v = resolveVault();
      if (!v.path || !existsSync(v.path)) throw new Error('没有配置 Obsidian 库路径');
      const scanned = await scanVault(v.path, false);
      const limit = Math.max(1, Math.min(40, Number(a.limit) || 12));
      const all = searchNotes(scanned.notes, query, 40, { body: a.body !== false });
      const notes = all.slice(0, limit).map((n) => ({
        title: n.title,
        path: n.path,
        folder: n.folder || '',
        words: n.words || 0,
        where: n.where || '',
        snippet: n.snippet || '',
        hits: n.hits || 0,
      }));
      return { query, total: all.length, truncated: all.length > notes.length, notes };
    },
  };
}

// 健康度：四因子（词数/出链/入链/新鲜度），给出分布与最该补的几条。
function fmtHealth(value) {
  const lines = [];
  lines.push('健康度 · ' + value.vault + ' · 平均 ' + value.average + '/100');
  lines.push('A ' + value.counts.A + ' / B ' + value.counts.B + ' / C ' + value.counts.C + ' / D ' + value.counts.D + '（共 ' + value.total + ' 篇）');
  if (!value.weak.length) {
    lines.push('没有需要补的笔记。');
    return lines.join('\n');
  }
  lines.push('最该补的 ' + value.weak.length + ' 篇（词数/出链/入链/距今天数）：');
  for (const w of value.weak) {
    lines.push('  · ' + w.grade + '-' + w.score + ' ' + w.title + '（' + w.words + ' 词 / ' + w.links + ' 链 / ' + w.inlinks + ' 入链 / ' + w.age + ' 天没动）');
  }
  lines.push('路径：');
  for (const w of value.weak) lines.push('  ' + w.path);
  return lines.join('\n');
}

function createHealthTool() {
  return {
    name: 'writing_pulse_health',
    description:
      '读本地 Obsidian 库的笔记健康度（只读）：按词数、出链、入链、新鲜度四因子打分，给出 A/B/C/D 分布和最该补的几条。用户问「哪些笔记该补」「笔记质量怎么样」时用它。',
    parameters: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: '最该补的列几条，默认 8，上限 30' },
      },
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object' },
      render(args, value) {
        return [{ type: 'text', text: fmtHealth(value) }];
      },
    },
    async execute(args) {
      const a = args || {};
      const v = resolveVault();
      if (!v.path || !existsSync(v.path)) throw new Error('没有配置 Obsidian 库路径');
      const now = Date.now();
      const scanned = await scanVault(v.path, false);
      const all = healthAll(scanned.notes, now);
      const stats = healthStatsOf(all);
      const limit = Math.max(1, Math.min(30, Number(a.limit) || 8));
      const weak = all.slice(0, limit).map((w) => ({
        title: w.title,
        path: w.path,
        grade: w.grade,
        score: w.score,
        words: w.words || 0,
        links: w.links || 0,
        inlinks: w.inlinks || 0,
        age: w.age === undefined ? 0 : w.age,
      }));
      return {
        vault: basename(v.path),
        average: stats.average,
        counts: stats.counts,
        total: stats.total,
        weak,
      };
    },
  };
}

// 笔记地图：目录分布、孤儿、断链、久未更新。
function fmtMap(value) {
  const lines = [];
  lines.push('笔记地图 · ' + value.vault + ' · ' + value.notes + ' 篇 / ' + value.dirs + ' 个目录');
  lines.push('孤儿 ' + value.orphans + ' 篇 · 断链目标 ' + value.breaks + ' 个 · 久未更新 ' + value.stale + ' 篇');
  if (value.biggest.length) {
    lines.push('最大的目录：');
    for (const d of value.biggest) lines.push('  · ' + (d.folder || '(根目录)') + '（' + d.notes + ' 篇 / ' + d.words + ' 词）');
  }
  if (value.lonely.length) {
    lines.push('最该接上的孤儿：');
    for (const o of value.lonely) lines.push('  · ' + o.title + '（' + o.words + ' 词 / ' + o.score + ' 分）');
  }
  if (value.dangling.length) {
    lines.push('断链：');
    for (const b of value.dangling) lines.push('  · ' + b.from + ' → [[' + b.to + ']]');
  }
  if (value.old.length) {
    lines.push('久未更新：');
    for (const s of value.old) lines.push('  · ' + s.title + '（' + s.daysAgo + ' 天前 / ' + s.words + ' 词）');
  }
  return lines.join('\n');
}

function createMapTool() {
  return {
    name: 'writing_pulse_map',
    description:
      '读本地 Obsidian 库的笔记地图（只读）：目录分布、孤儿笔记、断链、久未更新。用户问「哪些笔记没人链」「有没有断链」「库结构怎么样」时用它。',
    parameters: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: '每类列几条，默认 6，上限 20' },
      },
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object' },
      render(args, value) {
        return [{ type: 'text', text: fmtMap(value) }];
      },
    },
    async execute(args) {
      const a = args || {};
      const v = resolveVault();
      if (!v.path || !existsSync(v.path)) throw new Error('没有配置 Obsidian 库路径');
      const now = Date.now();
      const scanned = await scanVault(v.path, false);
      const limit = Math.max(1, Math.min(20, Number(a.limit) || 6));
      const map = vaultMap(scanned.notes, limit, now);
      const stale = staleNotes(scanned.notes, now, { days: Number(ACTIVE_SETTINGS.staleDays) || 90, limit });
      const tot = map.totals || {};
      return {
        vault: basename(v.path),
        notes: tot.notes || 0,
        dirs: tot.dirs || 0,
        orphans: tot.orphans || 0,
        breaks: tot.breaks || 0,
        stale: (map.stale && map.stale.total) || stale.length,
        biggest: (map.dirs || []).slice(0, limit).map((d) => ({ folder: d.folder, notes: d.notes, words: d.words })),
        lonely: (map.orphans || []).slice(0, limit).map((o) => ({
          title: o.title,
          path: o.path,
          words: o.words || 0,
          score: (o.health && o.health.score) || 0,
        })),
        dangling: (map.breaks || []).slice(0, limit).map((b) => ({ from: b.from, to: b.to })),
        old: stale.map((s) => ({ title: s.title, daysAgo: s.daysAgo, words: s.words })),
      };
    },
  };
}

// ---------------------------------------------------------------- slash 命令

// 命令结果直接由 UI 渲染，不进模型上下文——所以这里可以放心用完整的人话，
// 不必为了省 token 压成一行。
function createPulseCommands() {
  return [
    {
      name: 'pulse',
      description: '看一眼 Obsidian 库的写作脉冲（只读，不发模型消息）',
      input: { hint: '[7|30|90|365|all]' },
      async handler(invocation) {
        const raw = String((invocation && invocation.rawInput) || '').trim().toLowerCase();
        if (raw && RANGES.indexOf(raw) < 0) return { kind: 'error', text: '用法：/pulse [7|30|90|365|all]' };
        let p;
        try {
          p = await getPulse(raw, false, Date.now());
        } catch (err) {
          return { kind: 'error', text: '读取失败：' + (err && err.message ? err.message : String(err)) };
        }
        if (!p || p.ok === false) return { kind: 'error', text: (p && p.message) || '没有找到 Obsidian 库目录。' };
        return { kind: 'success', text: fmtRange(p) };
      },
    },
    {
      name: 'pulse-memo',
      description: '记一条速记到 Pulsewright，不用打开面板',
      input: { hint: '<一句话>' },
      handler(invocation) {
        const raw = String((invocation && invocation.rawInput) || '').trim();
        if (!raw) return { kind: 'error', text: '用法：/pulse-memo <一句话>' };
        const list = addMemo(raw, Date.now());
        return { kind: 'success', text: '已记下（' + list.length + '/' + MEMO_MAX + '）：' + raw.slice(0, 60) };
      },
    },
    {
      name: 'pulse-rescan',
      description: '丢掉缓存，重新扫描一遍 Obsidian 库（只读）',
      input: { hint: '（无参数）' },
      async handler() {
        const t0 = Date.now();
        let p;
        try {
          p = await getPulse('30', true, Date.now(), true);
        } catch (err) {
          return { kind: 'error', text: '重新扫描失败：' + (err && err.message ? err.message : String(err)) };
        }
        if (!p || p.ok === false) return { kind: 'error', text: (p && p.message) || '没有找到 Obsidian 库目录。' };
        const sc = p.scan || {};
        const lines = [];
        lines.push('重新扫描完成 · ' + basename(p.vault.path));
        lines.push('文件 ' + (sc.files || 0) + ' 篇 · 扫描 ' + (sc.ms || 0) + ' ms · 本次共 ' + (Date.now() - t0) + ' ms');
        if (sc.truncated) lines.push('提示：笔记数超过上限，只索引了前 ' + (sc.files || 0) + ' 篇。');
        if (sc.tooBig) lines.push('提示：有 ' + sc.tooBig + ' 篇超过单篇词数上限，只读了开头。');
        const sm = p.summary || {};
        lines.push('近 30 天：' + (sm.words || 0) + ' 词 / ' + (sm.notes || 0) + ' 篇 / 活跃 ' + (sm.active || 0) + ' 天。');
        return { kind: 'success', text: lines.join('\n') };
      },
    },
    {
      name: 'pulse-export',
      description: '把写作数据导出成文件，写进库里的 Pulsewright/ 目录',
      input: { hint: '[csv|json|memo|map|week]' },
      async handler(invocation) {
        const raw = String((invocation && invocation.rawInput) || '').trim().toLowerCase() || 'csv';
        const kinds = ['csv', 'json', 'memo', 'map', 'week'];
        if (kinds.indexOf(raw) < 0) return { kind: 'error', text: '用法：/pulse-export [' + kinds.join('|') + ']' };
        const cur = await currentNotes(false);
        if (raw !== 'memo' && (!cur || !cur.vaultPath)) return { kind: 'error', text: '没有找到 Obsidian 库目录。' };
        const now = Date.now();
        const stamp = dayKeyOf(now).replace(/-/g, '') + '-' + pad2(new Date(now).getHours()) + pad2(new Date(now).getMinutes());
        try {
          if (raw === 'csv') {
            const rel = writeIntoVault(cur.vaultPath, 'pulse-' + stamp + '.csv', exportCsv(cur.daily));
            return { kind: 'success', text: '已导出 CSV：' + rel + '（' + Object.keys(cur.daily).length + ' 天）' };
          }
          if (raw === 'json') {
            const text = exportBackup(cur.vaultPath, readMemos(), now, {
              includeMemos: ACTIVE_SETTINGS.includeMemosInBackup === true,
              includeSettings: ACTIVE_SETTINGS.exportIncludeSettings === true,
            });
            const rel = writeIntoVault(cur.vaultPath, 'pulse-' + stamp + '.json', text);
            return { kind: 'success', text: '已导出 JSON 备份：' + rel };
          }
          if (raw === 'memo') {
            const list = readMemos();
            if (!list.length) return { kind: 'error', text: '还没有速记可以导出。' };
            const base = (cur && cur.vaultPath) || resolveVault().path;
            if (!base) return { kind: 'error', text: '没有找到 Obsidian 库目录，速记只能导出到库里。' };
            const rel = writeIntoVault(base, 'memo-' + stamp + '.md', exportMemos(list));
            return { kind: 'success', text: '已导出 ' + list.length + ' 条速记：' + rel };
          }
          if (raw === 'map') {
            const map = vaultMap(cur.notes, 12, now);
            const stale = staleNotes(cur.notes, now, { days: Number(ACTIVE_SETTINGS.staleDays) || 90, limit: 30 });
            const rel = writeIntoVault(cur.vaultPath, 'map-' + stamp + '.md', exportMapReport(cur.notes, map, stale, now));
            return { kind: 'success', text: '已导出笔记地图：' + rel };
          }
          const rep = weekReport(cur.notes, cur.daily, 0, now);
          const rel = writeIntoVault(cur.vaultPath, 'week-' + stamp + '.md', rep.markdown);
          return { kind: 'success', text: '已导出本周复盘：' + rel + '（' + rep.label + '）' };
        } catch (err) {
          return { kind: 'error', text: '导出失败：' + (err && err.message ? err.message : String(err)) };
        }
      },
    },
    {
      name: 'pulse-map',
      description: '看一眼笔记地图：目录分布、孤儿、断链（只读）',
      input: { hint: '（无参数）' },
      async handler() {
        const cur = await currentNotes(false);
        if (!cur || !cur.vaultPath) return { kind: 'error', text: '没有找到 Obsidian 库目录。' };
        const map = vaultMap(cur.notes, 8, Date.now());
        const tot = map.totals || {};
        const lines = [];
        lines.push('笔记地图 · ' + basename(cur.vaultPath));
        lines.push('笔记 ' + (tot.notes || 0) + ' 篇 · 目录 ' + (tot.dirs || 0) + ' 个 · 孤儿 ' + (tot.orphans || 0) + ' 篇 · 断链目标 ' + (tot.breaks || 0) + ' 个');
        if (map.dirs.length) {
          lines.push('最大的目录：');
          for (const d of map.dirs.slice(0, 5)) lines.push('  · ' + d.folder + '（' + d.notes + ' 篇 / ' + d.words + ' 词）');
        }
        if (map.orphans.length) {
          lines.push('最该接上的孤儿：');
          for (const o of map.orphans.slice(0, 5)) {
            const g = o.health ? o.health.grade + '-' + o.health.score : '';
            lines.push('  · ' + o.title + '（' + o.words + ' 词' + (g ? ' · ' + g : '') + '）');
          }
        }
        if (map.breaks.length) {
          lines.push('断链：');
          for (const b of map.breaks.slice(0, 5)) lines.push('  · ' + b.from + ' → ' + b.to);
        }
        return { kind: 'success', text: lines.join('\n') };
      },
    },
    {
      name: 'pulse-insight',
      description: '看一眼洞察：健康度分布、写作时段、标签搭配（只读）',
      input: { hint: '（无参数）' },
      async handler() {
        const cur = await currentNotes(false);
        if (!cur || !cur.vaultPath) return { kind: 'error', text: '没有找到 Obsidian 库目录。' };
        const now = Date.now();
        const all = healthAll(cur.notes, now);
        const stats = healthStatsOf(all);
        const lines = [];
        lines.push('洞察 · ' + basename(cur.vaultPath));
        lines.push('健康度 ' + stats.average + '/100 · A ' + stats.counts.A + ' / B ' + stats.counts.B + ' / C ' + stats.counts.C + ' / D ' + stats.counts.D + '（共 ' + stats.total + ' 篇）');
        const weak = all.slice(0, 5);
        if (weak.length) {
          lines.push('最该补的：');
          for (const w of weak) lines.push('  · ' + w.grade + '-' + w.score + ' ' + w.title + '（' + w.words + ' 词 / ' + w.links + ' 链）');
        }
        const hist = hourHist(cur.notes, {});
        let best = hist[0];
        for (const h of hist) if (h.words > best.words) best = h;
        if (best && best.words) lines.push('最集中的写作时段：' + pad2(best.hour) + ':00 前后 · ' + best.words + ' 词');
        const tags = tagTop(cur.notes, 6);
        if (tags.length) lines.push('最常用的标签：' + tags.map((x) => x.tag + '(' + x.count + ')').join(' · '));
        const pairs = tagPairs(cur.notes, 3);
        if (pairs.length) lines.push('最常一起出现：' + pairs.map((p) => p.a + ' + ' + p.b + '(' + p.count + ')').join(' · '));
        return { kind: 'success', text: lines.join('\n') };
      },
    },
  ];
}

// ---------------------------------------------------------------- entry

export const inject = ['webServer', 'tools'];

// exported for tests and for embedding into other hosts
export {
  countWords,
  countLinks,
  parseFrontmatter,
  parseDateStr,
  dateFromPath,
  collectNote,
  buildDaily,
  scoreOf,
  rangeWindow,
  summarize,
  streaks,
  weekCompare,
  bulkImportSuspect,
  nearestActiveDay,
  pickRangeFor,
  scanVault,
  resolveVault,
  buildPayload,
  getPulse,
  linkTargetsOf,
  isPlaceholderTarget,
  hourHist,
  hourGrid,
  tagTop,
  tagPairs,
  normTitle,
  similarNotes,
  noteHealth,
  weekBands,
  monthly,
  moonCells,
  moonMonths,
  lanes,
  todayView,
  todayCard,
  recentNotes,
  weekWordsRecap,
  readSnooze,
  writeSnooze,
  vaultMap,
  milestones,
  inLinkCounts,
  inLinkOf,
  healthAll,
  healthList,
  healthStatsOf,
  weeklyMarkdown,
  weekReport,
  writeIntoVault,
  echoLead,
  echoPicks,
  yearYears,
  yearBook,
  libraryFacts,
  dayDetail,
  staleNotes,
  searchNotes,
  notesByTag,
  snippetOf,
  pickReview,
  rhythm,
  moonSparse,
  moonMonthsSparse,
  moonMonthAt,
  parseLanesText,
  laneMatches,
  customLanes,
  laneGapDays,
  laneStatus,
  laneAdvice,
  lanePretty,
  suggestLanes,
  exportCsv,
  exportMemos,
  exportBackup,
  writeDirName,
  cleanFolderName,
  exportYearReport,
  exportMapReport,
  currentNotes,
  createPulseTool,
  createDayTool,
  createSearchTool,
  createHealthTool,
  createMapTool,
  stampText,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  sanitizeSettings,
  excludedHit,
  excludedByFrontmatter,
  readMemos,
  writeMemos,
  readSessions,
  writeSessions,
  mergeSession,
  sessionSeconds,
  applySessions,
  dailyWithSessions,
  recordFocus,
  flushFocus,
  isNotePath,
  startFocusWatch,
  addMemo,
  updateMemo,
  removeMemo,
  SCENES,
  settingsKey,
  isTrustedRequest,
  rejectUntrusted,
  demoBundle,
  demoPayload,
  createNote,
  dayKeyOf,
  openQuestions,
  draftNotes,
  tagMomentum,
  thinkView,
  buildAiContext,
  aiReviewSystem,
  aiQuestionsSystem,
  parseAiQuestions,
  aiPublicConfig,
  aiSaveConfig,
  aiChat,
  AI_PRESETS,
  createThinkTool,
  createPulseCommands,
  MATERIALS,
};

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({ kind: 'prefix', path: ROUTE_PREFIX, handler: handleRequest }), 'pulsewright: http route');
  // 宿主准入：有 connection 就接上，没有就退回自检（老宿主仍可用，只是少一层）
  if (typeof ctx.inject === 'function') {
    ctx.inject(['connection'], (connCtx) => {
      const conn = connCtx.connection;
      if (!conn || typeof conn.requestRejection !== 'function') return;
      hostRejection = (req) => {
        try {
          return conn.requestRejection(req);
        } catch (err) {
          return 403;
        }
      };
    });
  } else if (ctx.connection && typeof ctx.connection.requestRejection === 'function') {
    const conn = ctx.connection;
    hostRejection = (req) => {
      try {
        return conn.requestRejection(req);
      } catch (err) {
        return 403;
      }
    };
  }
  // 专注时长只有文件系统这一层能同时看到 DSH 和 Obsidian 的保存，所以单独挂一个监听
  ctx.effect(() => startFocusWatch(), 'pulsewright: focus watch');
  ctx.effect(() => ctx.tools.register(createPulseTool()), 'pulsewright: pulse tool');
  ctx.effect(() => ctx.tools.register(createDayTool()), 'pulsewright: day tool');
  ctx.effect(() => ctx.tools.register(createSearchTool()), 'pulsewright: search tool');
  ctx.effect(() => ctx.tools.register(createHealthTool()), 'pulsewright: health tool');
  ctx.effect(() => ctx.tools.register(createMapTool()), 'pulsewright: map tool');
  ctx.effect(() => ctx.tools.register(createThinkTool()), 'pulsewright: think tool');
  // 宿主没有 commands 服务时静默跳过，不影响面板与工具；
  // 测试里的假 ctx 没有 inject，也一样跳过。
  if (typeof ctx.inject === 'function') {
    ctx.inject(['commands'], (commandCtx) => {
      for (const def of createPulseCommands()) commandCtx.commands.register(def);
    });
  }
}