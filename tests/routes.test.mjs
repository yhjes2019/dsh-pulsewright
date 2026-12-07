// HTTP 路由级测试：把 index.js 的 apply() 挂到假 ctx 上，直接驱动 handleRequest。
// 不需要启动 DSH 宿主，也不需要重载插件，路由是否真的能通在这里就能看出来。
import { EventEmitter } from 'node:events';
import { mkdtempSync, rmSync, readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// 测试会写 config.json / memos.json / sessions.json。指到临时目录，绝不碰用户真实配置。
// 库路径不受影响：readConfig 读不到 vaultPath 时会退回 DEFAULT_VAULTS。
// 测试进程也会 fs.watch 真实库；真实库随时被别的程序写，会让 focus 用例随机失败。
// 置这个环境变量让 startFocusWatch 直接返回空清理函数。
process.env.PULSEWRIGHT_NOWATCH = '1';
const TMP_PROFILE = mkdtempSync(join(tmpdir(), 'pw-test-'));
process.env.DSH_PROFILE_DIR = TMP_PROFILE;
process.on('exit', () => {
  try { rmSync(TMP_PROFILE, { recursive: true, force: true }); } catch (err) { /* ignore */ }
});

import * as m from '../index.js';

let pass = 0;
let fail = 0;
function ok(name, cond, extra) {
  if (cond) {
    pass += 1;
    console.log('  ok  ' + name);
  } else {
    fail += 1;
    console.log('  FAIL ' + name + (extra ? ' :: ' + extra : ''));
  }
}

// ---- 假 ctx：只实现 apply() 会用到的注册面
let handler = null;
const directives = [];
const registeredCommands = [];
function makeCtx() {
  return {
    effect(fn) { if (typeof fn === 'function') fn(); return () => {}; },
    locale: {
      register() {},
      bind() { return (k) => k; },
    },
    slots: {
      inject(_slot, fn) { if (typeof fn === 'function') fn(); return () => {}; },
      register() { return () => {}; },
    },
    webServer: {
      register(d) { directives.push(d); handler = d.handler; return () => {}; },
    },
    tools: {
      register() { return () => {}; },
    },
    inject(deps, fn) {
      if (deps.indexOf('commands') >= 0 && typeof fn === 'function') {
        fn({ commands: { register(def) { registeredCommands.push(def); return () => {}; } } });
      }
      return () => {};
    },
  };
}

const mod = m.default && m.default.apply ? m.default : m;
mod.apply(makeCtx());
ok('apply 注册了 webServer 指令', !!handler && directives.length > 0);
ok('apply 注册了六条 slash 命令', registeredCommands.length === 6, registeredCommands.map(c => c.name));
ok('slash 命令含 pulse', registeredCommands.some(c => c.name === 'pulse'), registeredCommands.map(c => c.name));
ok('slash 命令含 pulse-memo', registeredCommands.some(c => c.name === 'pulse-memo'), registeredCommands.map(c => c.name));

// ---- 假 req/res
function fakeReq(method, url, body) {
  const req = new EventEmitter();
  req.method = method;
  req.url = url;
  req.headers = { host: '127.0.0.1:54814', 'content-type': 'application/json' };
  req.socket = { remoteAddress: '127.0.0.1' };
  req.connection = req.socket;
  if (body) req._body = body;
  return req;
}

function fakeRes() {
  const res = {
    statusCode: 0,
    headers: {},
    body: '',
    writeHead(code, h) {
      res.statusCode = code;
      if (h) Object.assign(res.headers, h);
      return res;
    },
    setHeader(k, v) { res.headers[k.toLowerCase()] = v; },
    end(chunk) {
      if (chunk) res.body += String(chunk);
      res.done = true;
    },
  };
  return res;
}

async function call(method, url, body) {
  const req = fakeReq(method, url, body);
  const res = fakeRes();
  const pending = handler(req, res);
  if (body) {
    // readBody 依赖 data/end 事件
    req.emit('data', Buffer.from(body));
  }
  req.emit('end');
  await pending;
  let json = null;
  try { json = JSON.parse(res.body); } catch (e) { json = null; }
  return { status: res.statusCode, body: res.body, json, headers: res.headers };
}

function stamp(ms) {
  const d = new Date(ms);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

const now = Date.now();
const today = stamp(now);

// ---- 1) 日详情
const day = await call('GET', '/pulsewright/api/day?key=' + today);
ok('GET /api/day 200', day.status === 200, String(day.status) + ' ' + day.body.slice(0, 120));
ok('GET /api/day 带 entry', !!(day.json && day.json.entry), day.body.slice(0, 120));
ok('GET /api/day key 回显', !!(day.json && day.json.key === today));

// ---- 2) 日详情参数校验
const badDay = await call('GET', '/pulsewright/api/day?key=xx');
ok('GET /api/day 坏 key 400', badDay.status === 400, String(badDay.status));

// ---- 3) 搜索
const search = await call('GET', '/pulsewright/api/search?q=%E9%92%A2%E7%90%B4&limit=5');
ok('GET /api/search 200', search.status === 200, String(search.status));
ok('GET /api/search 有结果', !!(search.json && Array.isArray(search.json.hits) && search.json.hits.length > 0), search.body.slice(0, 120));

// ---- 4) 导出 csv / map / memo / json / year
for (const kind of ['csv', 'map', 'memo', 'json', 'year']) {
  const r = await call('GET', '/pulsewright/api/export?kind=' + kind);
  const good = r.status === 200 && r.json && r.json.ok === true && typeof r.json.text === 'string' && r.json.text.length > 0 && !!r.json.name;
  ok('GET /api/export?kind=' + kind, good, r.body.slice(0, 100));
}

const csv = await call('GET', '/pulsewright/api/export?kind=csv');
ok('csv 有 BOM 表头', csv.json.text.replace(/^\ufeff/, '').startsWith('date,score,words,notes,links,revisions'));
ok('csv mime', String(csv.json.mime).indexOf('text/csv') === 0, csv.json.mime);
ok('csv 文件名 .csv', /\.csv$/.test(csv.json.name), csv.json.name);

// ---- 5) 导出未知 kind
const badExport = await call('GET', '/pulsewright/api/export?kind=zzz');
ok('未知 kind 400', badExport.status === 400, String(badExport.status));

// ---- 5b) 速记上限：GET 与 POST 都要回 cap
const memoGet = await call('GET', '/pulsewright/api/memos');
ok('GET /api/memos 回 cap', memoGet.status === 200 && memoGet.json && memoGet.json.cap === 200, memoGet.body.slice(0, 120));
const memoAdd = await call('POST', '/pulsewright/api/memos', JSON.stringify({ action: 'add', text: '速记上限测试' }));
ok('POST /api/memos 回 cap', memoAdd.status === 200 && memoAdd.json && memoAdd.json.cap === 200, memoAdd.body.slice(0, 120));

// ---- 6) 写赛道配置，再从 pulse 读回来
const lanes = await call('POST', '/pulsewright/api/lanes', JSON.stringify({ text: '测试赛道 | tag:dsh | 3' }));
ok('POST /api/lanes 200', lanes.status === 200, String(lanes.status) + ' ' + lanes.body.slice(0, 120));
ok('POST /api/lanes 回 lanesText', !!(lanes.json && lanes.json.lanesText === '测试赛道 | tag:dsh | 3'), lanes.json && JSON.stringify(lanes.json.lanesText));
const pulse = await call('GET', '/pulsewright/api/pulse?range=90');
ok('GET /api/pulse 200', pulse.status === 200, String(pulse.status));
ok('pulse 带 lanesCustom', !!(pulse.json && Array.isArray(pulse.json.views.lanesCustom) && pulse.json.views.lanesCustom.length === 1), pulse.json && JSON.stringify((pulse.json.views || {}).lanesCustom));
ok('lanesCustom 命中 tag:dsh', !!(pulse.json.views.lanesCustom[0] && pulse.json.views.lanesCustom[0].notes > 0), pulse.json && JSON.stringify(pulse.json.views.lanesCustom[0]));
ok('pulse 带 stale 数组', !!(pulse.json && Array.isArray(pulse.json.views.stale)), 'missing');
ok('pulse map totals 有 notes', !!(pulse.json && pulse.json.views.map.totals.notes > 0), pulse.json && JSON.stringify(pulse.json.views.map.totals));

// 清掉刚才写的赛道配置，别把用户配置留脏
await call('POST', '/pulsewright/api/lanes', JSON.stringify({ text: '' }));

// ---- 7) range 透传
const p7 = await call('GET', '/pulsewright/api/pulse?range=7');
ok('pulse?range=7 days=7', !!(p7.json && p7.json.days.length === 7), p7.json && String(p7.json.days && p7.json.days.length));

// ---- 7.5) 扫描设置读写
const st0 = await call('GET', '/pulsewright/api/settings');
ok('GET /api/settings 200', st0.status === 200, String(st0.status));
ok('settings 默认 scoreCap=120', !!(st0.json && st0.json.settings && st0.json.settings.scoreCap === 120), st0.json && JSON.stringify(st0.json.settings));
ok('settings 带 defaults', !!(st0.json && st0.json.defaults && st0.json.defaults.staleDays === 90), 'missing defaults');
ok('settings 默认 sessionGapMin=5', !!(st0.json && st0.json.settings && st0.json.settings.sessionGapMin === 5), st0.json && JSON.stringify(st0.json.settings));
ok('defaults 带 sessionGapMin', !!(st0.json && st0.json.defaults && st0.json.defaults.sessionGapMin === 5), 'missing sessionGapMin');

const st1 = await call('POST', '/pulsewright/api/settings', JSON.stringify({ settings: { scoreCap: 60, staleDays: 30 } }));
ok('POST /api/settings 200', st1.status === 200, String(st1.status));
ok('POST 回写 scoreCap', !!(st1.json && st1.json.settings && st1.json.settings.scoreCap === 60), st1.json && JSON.stringify(st1.json.settings));
ok('POST 顺带回整份 pulse', !!(st1.json && st1.json.vault && st1.json.vault.files > 0), 'no vault in payload');

const stGap = await call('POST', '/pulsewright/api/settings', JSON.stringify({ settings: { sessionGapMin: 12 } }));
ok('sessionGapMin 可写', !!(stGap.json && stGap.json.settings && stGap.json.settings.sessionGapMin === 12), stGap.json && JSON.stringify(stGap.json.settings));
const stGapBad = await call('POST', '/pulsewright/api/settings', JSON.stringify({ settings: { sessionGapMin: 9999 } }));
ok('sessionGapMin 夹到上限 120', !!(stGapBad.json && stGapBad.json.settings && stGapBad.json.settings.sessionGapMin === 120), stGapBad.json && JSON.stringify(stGapBad.json.settings));

const st2 = await call('POST', '/pulsewright/api/settings', JSON.stringify({ settings: { scoreCap: 60, excludedFolders: '04_来源' } }));
ok('排除目录后篇数变少', !!(st2.json && st2.json.vault && st1.json && st2.json.vault.files < st1.json.vault.files), st2.json && JSON.stringify([st2.json.vault.files, st1.json.vault.files]));

const stBad = await call('POST', '/pulsewright/api/settings', '{oops');
ok('设置坏 JSON 400', stBad.status === 400, String(stBad.status));

await call('POST', '/pulsewright/api/settings', JSON.stringify({ settings: st0.json.defaults }));
const stR = await call('GET', '/pulsewright/api/settings');
ok('设置已恢复默认', !!(stR.json && stR.json.settings.scoreCap === 120 && stR.json.settings.excludedFolders === '' && stR.json.settings.sessionGapMin === 5), stR.json && JSON.stringify(stR.json.settings));

// ---- 7.6) 专注会话：GET 空态 → POST 记一次 → GET 有数
const f0 = await call('GET', '/pulsewright/api/focus');
ok('GET /api/focus 200', f0.status === 200, String(f0.status) + ' ' + f0.body.slice(0, 120));
ok('focus 空态 sessions=0', !!(f0.json && f0.json.sessions === 0 && f0.json.sec === 0), f0.json && JSON.stringify(f0.json));

const atDay = new Date();
atDay.setHours(10, 0, 0, 0);
const at = atDay.getTime();
const f1 = await call('POST', '/pulsewright/api/focus', JSON.stringify({ at }));
ok('POST /api/focus 200', f1.status === 200, String(f1.status) + ' ' + f1.body.slice(0, 120));
ok('focus 记到 1 段', !!(f1.json && f1.json.sessions === 1), f1.json && JSON.stringify(f1.json));
ok('focus 单点算 60 秒', !!(f1.json && f1.json.sec === 60), f1.json && JSON.stringify(f1.json));

const f2 = await call('POST', '/pulsewright/api/focus', JSON.stringify({ at: at + 90000 }));
ok('focus 90 秒后仍在同一段', !!(f2.json && f2.json.sessions === 1), f2.json && JSON.stringify(f2.json));
ok('focus 时长累加到 90 秒', !!(f2.json && f2.json.sec === 90), f2.json && JSON.stringify(f2.json));

const f3 = await call('POST', '/pulsewright/api/focus', JSON.stringify({ at: at + 90000 + 6 * 60000 }));
ok('focus 超 5 分钟开新段', !!(f3.json && f3.json.sessions === 2), f3.json && JSON.stringify(f3.json));

const fBad = await call('POST', '/pulsewright/api/focus', '{oops');
ok('focus 坏 JSON 400', fBad.status === 400, String(fBad.status));

// ---- 7.7) pulse 里的 focusSec：今天有实测就该是 measured
const pf = await call('GET', '/pulsewright/api/pulse?range=90');
const todayEntry = pf.json && pf.json.days && pf.json.days[pf.json.days.length - 1];
ok('pulse 今天带 focusSec', !!(todayEntry && todayEntry.focusSec > 0), todayEntry && JSON.stringify(todayEntry));
ok('pulse 今天标 measured', !!(todayEntry && todayEntry.timeQuality === 'measured'), todayEntry && JSON.stringify(todayEntry));
ok('pulse summary 带 focusSec', !!(pf.json && pf.json.summary && pf.json.summary.focusSec > 0), pf.json && JSON.stringify(pf.json.summary));
ok('pulse summary 带 measuredDays', !!(pf.json && pf.json.summary && pf.json.summary.measuredDays >= 1), pf.json && JSON.stringify(pf.json.summary));

// ---- 8) 未知路由 404
const missing = await call('GET', '/pulsewright/api/nope');
ok('未知路由 404', missing.status === 404, String(missing.status));

// ---- 9) 跨源拒绝（非 loopback 来源才走 origin 校验）
const req = fakeReq('GET', '/pulsewright/api/pulse');
req.headers = { host: '127.0.0.1:54814', origin: 'https://evil.example' };
req.socket.remoteAddress = '10.1.2.3';
const res = fakeRes();
await handler(req, res);
ok('跨源 403', res.statusCode === 403, String(res.statusCode));

console.log('');
// ---- 7.8) 标签下笔记：GET /api/tag
const tg0 = await call('GET', '/pulsewright/api/tag?tag=');
ok('tag 空标签 200 且空列表', tg0.status === 200 && tg0.json && tg0.json.ok && (tg0.json.notes || []).length === 0, tg0.body.slice(0, 160));

const tg1 = await call('GET', '/pulsewright/api/tag?tag=dsh');
ok('tag=dsh 200', tg1.status === 200 && tg1.json && tg1.json.ok, tg1.body.slice(0, 160));
ok('tag=dsh 有笔记', !!(tg1.json && (tg1.json.notes || []).length > 0), tg1.json && String((tg1.json.notes || []).length));
ok('tag=dsh 按词数降序', (function () {
  const a = (tg1.json && tg1.json.notes) || [];
  for (let i = 1; i < a.length; i += 1) if ((a[i - 1].words || 0) < (a[i].words || 0)) return false;
  return true;
})(), tg1.json && JSON.stringify((tg1.json.notes || []).slice(0, 3).map((x) => x.words)));
ok('tag 笔记行带 title/path', !!(tg1.json && tg1.json.notes && tg1.json.notes[0] && tg1.json.notes[0].title && tg1.json.notes[0].path), tg1.json && JSON.stringify(tg1.json.notes[0]));

const tg2 = await call('GET', '/pulsewright/api/tag?tag=__nope__');
ok('tag 不存在返回空', tg2.status === 200 && tg2.json && (tg2.json.notes || []).length === 0, tg2.body.slice(0, 120));

// ---- 7.9) 周复盘：GET /api/week
const wk0 = await call('GET', '/pulsewright/api/week');
ok('week 默认 200', wk0.status === 200 && wk0.json && wk0.json.ok, wk0.body.slice(0, 160));
ok('week offset=0 有 start/end', !!(wk0.json && wk0.json.start && wk0.json.end), wk0.json && wk0.json.start);
ok('week 带四格 now/prev', !!(wk0.json && wk0.json.now && wk0.json.prev && typeof wk0.json.now.words === 'number'), wk0.json && JSON.stringify(wk0.json.now));
ok('week 带 markdown', !!(wk0.json && typeof wk0.json.markdown === 'string' && wk0.json.markdown.indexOf('# 这一周') === 0), wk0.json && String(wk0.json.markdown || '').slice(0, 40));

const wk1 = await call('GET', '/pulsewright/api/week?offset=-1');
ok('week offset=-1 200', wk1.status === 200 && wk1.json && wk1.json.ok, wk1.body.slice(0, 160));
ok('week offset=-1 比本周早 7 天', !!(wk1.json && wk0.json && wk1.json.start < wk0.json.start), wk1.json && wk1.json.start + ' < ' + wk0.json.start);

const wk2 = await call('GET', '/pulsewright/api/week?offset=-9999');
ok('week offset 极值仍 200 且 start 有效', wk2.status === 200 && wk2.json && /^\d{4}-\d{2}-\d{2}$/.test(String(wk2.json.start || '')), wk2.json && wk2.json.start);

ok('week offset 越界夹到 -260', wk2.json && wk2.json.offset === -260, wk2.json && String(wk2.json.offset));
const wk3 = await call('GET', '/pulsewright/api/export?kind=week&offset=-1');
ok('export week offset=-1 名字带日期', wk3.status === 200 && wk3.json && /^Pulsewright-week-\d{4}-\d{2}-\d{2}\.md$/.test(String(wk3.json.name || '')), wk3.json && wk3.json.name);
ok('export week 正文含「这一周」', !!(wk3.json && String(wk3.json.text || '').indexOf('# 这一周') === 0), wk3.json && String(wk3.json.text || '').slice(0, 30));

// ---- 7.9b) 库变动探针：GET /api/stamp
const stp = await call('GET', '/pulsewright/api/stamp');
ok('stamp 200', stp.status === 200 && stp.json && stp.json.ok, stp.body.slice(0, 160));
ok('stamp 是数字', stp.json && typeof stp.json.stamp === 'number', stp.json && String(stp.json.stamp));
ok('stamp 带 demo/day', !!(stp.json && typeof stp.json.demo === 'boolean' && /^\d{4}-\d{2}-\d{2}$/.test(String(stp.json.day || ''))), stp.json && JSON.stringify(stp.json));
ok('stamp 不扫库（响应很小）', stp.body.length < 200, String(stp.body.length));

// ---- 7.10) 单月月相：GET /api/moon
const mn0 = await call('GET', '/pulsewright/api/moon');
ok('moon 默认 200', mn0.status === 200 && mn0.json && mn0.json.ok, mn0.body.slice(0, 160));
ok('moon 有 42 格', !!(mn0.json && Array.isArray(mn0.json.cells) && mn0.json.cells.length === 42), mn0.json && String((mn0.json.cells || []).length));
ok('moon 带 year/month/label/lead/days', !!(mn0.json && mn0.json.year && mn0.json.month && mn0.json.label && typeof mn0.json.lead === 'number' && mn0.json.days), mn0.json && JSON.stringify({ y: mn0.json.year, m: mn0.json.month, lead: mn0.json.lead, days: mn0.json.days }));
ok('moon 带亮度分母 cap', !!(mn0.json && typeof mn0.json.cap === 'number' && mn0.json.cap >= 120), mn0.json && String(mn0.json.cap));

const mn1 = await call('GET', '/pulsewright/api/moon?offset=-1');
ok('moon offset=-1 200', mn1.status === 200 && mn1.json && mn1.json.ok, mn1.body.slice(0, 160));
ok('moon offset=-1 月份比本月早', !!(mn0.json && mn1.json && String(mn1.json.label) !== String(mn0.json.label)), mn1.json && mn1.json.label);

const mn2 = await call('GET', '/pulsewright/api/moon?offset=-99999');
ok('moon offset 越界夹到 -240', mn2.json && mn2.json.offset === -240, mn2.json && String(mn2.json.offset));
ok('moon 极值仍 42 格', !!(mn2.json && (mn2.json.cells || []).length === 42), mn2.json && String((mn2.json.cells || []).length));

const mn3 = await call('GET', '/pulsewright/api/moon?offset=3');
ok('moon offset=3 允许（未来月）', mn3.status === 200 && mn3.json && mn3.json.ok && mn3.json.offset === 3, mn3.json && String(mn3.json.offset));

// ---- 7.11) 今日一卡「先放着」：POST /api/snooze
const sn0 = await call('POST', '/pulsewright/api/snooze', JSON.stringify({ path: 'notes/fake-a.md' }));
ok('snooze 记一条 200', sn0.status === 200 && sn0.json && sn0.json.ok && sn0.json.snoozed === 1, sn0.body.slice(0, 160));
const sn1 = await call('POST', '/pulsewright/api/snooze', JSON.stringify({ path: 'notes/fake-b.md' }));
ok('snooze 累加到 2', sn1.json && sn1.json.snoozed === 2, sn1.json && String(sn1.json.snoozed));
ok('snooze 当天日期正确', !!(sn1.json && /^\d{4}-\d{2}-\d{2}$/.test(String(sn1.json.day || ''))), sn1.json && sn1.json.day);
const sn2 = await call('POST', '/pulsewright/api/snooze', JSON.stringify({ reset: true }));
ok('snooze reset 清零', sn2.json && sn2.json.ok && sn2.json.snoozed === 0, sn2.json && String(sn2.json.snoozed));
const sn3 = await call('POST', '/pulsewright/api/snooze', 'not json');
ok('snooze 坏 JSON 400', sn3.status === 400, String(sn3.status));

// ---- 7.12) 今日一卡 / 环比 / 最近笔记（纯函数）
const _notes = m.recentNotes([{ path: 'a.md', title: 'A', words: 10, mtimeMs: 1000 }, { path: 'b.md', title: 'B', words: 20, mtimeMs: 3000 }, { path: 'c.md', words: 0 }], 5);
ok('recentNotes 按 mtime 倒序且跳过无 mtime', _notes.length === 2 && _notes[0].path === 'b.md', JSON.stringify(_notes));
const _rc = m.weekWordsRecap({}, Date.now());
ok('weekWordsRecap 无数据时 hasData=false', _rc.hasData === false && _rc.last === 0, JSON.stringify(_rc));
const _rc2 = m.weekWordsRecap((() => {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dow = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - dow);
  const last = new Date(monday.getTime() - 7 * 86400000);
  const prev = new Date(last.getTime() - 7 * 86400000);
  const k = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  return { [k(last)]: { words: 300 }, [k(prev)]: { words: 100 } };
})(), Date.now());
ok('weekWordsRecap 算出上周与前一周', _rc2.last === 300 && _rc2.before === 100 && _rc2.pct === 200, JSON.stringify(_rc2));

const _tc0 = m.todayCard([], Date.now(), {});
ok('todayCard 空库给 empty', _tc0.kind === 'empty', JSON.stringify(_tc0));
const _tc1 = m.todayCard([{ path: 'x.md', title: 'X', words: 100, mtimeMs: Date.now() }], Date.now(), {});
ok('todayCard 无旧账时退到最近一篇', _tc1.kind === 'recent' && _tc1.path === 'x.md', JSON.stringify(_tc1));
const _old = Date.now() - 200 * 86400000;
const _tc2 = m.todayCard([{ path: 'y.md', title: 'Y', words: 800, mtimeMs: _old, body: '正文内容' }], Date.now(), {});
ok('todayCard 有旧账时优先 review', _tc2.kind === 'review' && _tc2.path === 'y.md' && _tc2.daysAgo >= 199, JSON.stringify(_tc2));
const _tc3 = m.todayCard([{ path: 'y.md', title: 'Y', words: 800, mtimeMs: _old }], Date.now(), { 'y.md': 1 });
ok('todayCard 放下的旧账不再出现', _tc3.kind !== 'review', JSON.stringify(_tc3));


// ---- 7.11) 周报图数据：weekReport.days
const wd = await call('GET', '/pulsewright/api/week?offset=-1');
ok('week 带 7 天逐日 days', !!(wd.json && Array.isArray(wd.json.days) && wd.json.days.length === 7),
  wd.json && String((wd.json.days || []).length));
ok('week days 每项带 key/score/words/notes',
  !!(wd.json && wd.json.days.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d.key || ''))
    && typeof d.score === 'number' && typeof d.words === 'number' && typeof d.notes === 'number')),
  wd.json && JSON.stringify((wd.json.days || [])[0]));
ok('week days 首尾相差 6 天',
  !!(wd.json && wd.json.days.length === 7
    && (Date.parse(wd.json.days[6].key) - Date.parse(wd.json.days[0].key)) === 6 * 86400000),
  wd.json && wd.json.days[0].key + '→' + wd.json.days[6].key);
ok('week days 与 now 的词数一致',
  !!(wd.json && wd.json.now && wd.json.days.reduce((a, d) => a + d.words, 0) === wd.json.now.words),
  wd.json && (wd.json.days.reduce((a, d) => a + d.words, 0) + ' vs ' + wd.json.now.words));

// ---- 7.12) 写入库：writeIntoVault 只许落在 Pulsewright/ 下
const writeRoot = mkdtempSync(join(tmpdir(), 'pw-write-'));
const rel = m.writeIntoVault ? m.writeIntoVault(writeRoot, '复盘-2026-12-07.md', '# hi\n') : null;
ok('writeIntoVault 存在且返回相对路径', rel === 'Pulsewright/复盘-2026-12-07.md', String(rel));
ok('writeIntoVault 真的落盘',
  !!(rel && readFileSync(join(writeRoot, 'Pulsewright', '复盘-2026-12-07.md'), 'utf8').indexOf('# hi') === 0),
  String(rel));
const rel2 = m.writeIntoVault ? m.writeIntoVault(writeRoot, '../../evil.md', 'x') : null;
ok('writeIntoVault 把路径穿越压平', !!(rel2 && rel2.indexOf('Pulsewright/') === 0 && rel2.indexOf('..') !== 0), String(rel2));
let threw = false;
try { m.writeIntoVault(writeRoot, '   ', 'x'); } catch (e) { threw = true; }
ok('writeIntoVault 拒绝空文件名', threw === true);
rmSync(writeRoot, { recursive: true, force: true });

// ---- 7.13) POST /api/write 的坏 kind
const wbad = await call('POST', '/pulsewright/api/write', JSON.stringify({ kind: 'nope' }));
ok('write 坏 kind 返回 400', wbad.status === 400, String(wbad.status));

// ---- 7.14) POST /api/scene：画风切换只改观感，不重扫
const scBad = await call('POST', '/pulsewright/api/scene', JSON.stringify({ scene: 'chrome' }));
ok('scene 坏值返回 400', scBad.status === 400, String(scBad.status));
ok('scene 坏值带可选列表', !!(scBad.json && Array.isArray(scBad.json.scenes) && scBad.json.scenes.length === 4),
  scBad.json && JSON.stringify(scBad.json.scenes));
const scOk = await call('POST', '/pulsewright/api/scene', JSON.stringify({ scene: 'mono' }));
ok('scene 合法值 200', scOk.status === 200 && scOk.json && scOk.json.scene === 'mono', String(scOk.status));
ok('scene 落进 settings', !!(scOk.json && scOk.json.settings && scOk.json.settings.sceneStyle === 'mono'),
  scOk.json && scOk.json.settings && scOk.json.settings.sceneStyle);
{
  // 画风不进 settingsKey ⇒ 换皮之后下一次 /api/pulse 不该重扫
  const before = m.settingsKey();
  await call('POST', '/pulsewright/api/scene', JSON.stringify({ scene: 'star' }));
  ok('换画风不改 settingsKey', m.settingsKey() === before, [before, m.settingsKey()]);
  const again = await call('GET', '/pulsewright/api/pulse?range=7');
  ok('换画风后 payload 仍带 sceneStyle',
    !!(again.json && again.json.settings && again.json.settings.sceneStyle === 'star'),
    again.json && again.json.settings && again.json.settings.sceneStyle);
  await call('POST', '/pulsewright/api/scene', JSON.stringify({ scene: 'pixel' }));
}

// ---- 7.14b) POST /api/material：卡片材质切换只改观感，不重扫
const mtBad = await call('POST', '/pulsewright/api/material', JSON.stringify({ material: 'glass' }));
ok('material 坏值返回 400', mtBad.status === 400, String(mtBad.status));
ok('material 坏值带可选列表',
  !!(mtBad.json && Array.isArray(mtBad.json.materials) && mtBad.json.materials.length === 2),
  mtBad.json && JSON.stringify(mtBad.json.materials));
{
  const before = m.settingsKey();
  const mtOk = await call('POST', '/pulsewright/api/material', JSON.stringify({ material: 'acrylic' }));
  ok('material 合法值 200', mtOk.status === 200 && mtOk.json && mtOk.json.material === 'acrylic', String(mtOk.status));
  ok('material 落进 settings',
    !!(mtOk.json && mtOk.json.settings && mtOk.json.settings.materialStyle === 'acrylic'),
    mtOk.json && mtOk.json.settings && mtOk.json.settings.materialStyle);
  ok('换材质不改 settingsKey', m.settingsKey() === before, [before, m.settingsKey()]);
  const mtAgain = await call('GET', '/pulsewright/api/pulse?range=7');
  ok('换材质后 payload 仍带 materialStyle',
    !!(mtAgain.json && mtAgain.json.settings && mtAgain.json.settings.materialStyle === 'acrylic'),
    mtAgain.json && mtAgain.json.settings && mtAgain.json.settings.materialStyle);
  await call('POST', '/pulsewright/api/material', JSON.stringify({ material: 'frosted' }));
}

// ---- 7.15) createNote：只建空笔记，不覆盖同名
const noteRoot = mkdtempSync(join(tmpdir(), 'pw-newnote-'));
const noteA = m.createNote(noteRoot, Date.now());
ok('createNote 返回相对文件名', /^\u672a\u547d\u540d-\d{4}-\d{2}-\d{2}-\d{4}\.md$/.test(String(noteA)),
  String(noteA));
ok('createNote 真的建出空文件', readFileSync(join(noteRoot, String(noteA)), 'utf8') === '');
const noteB = m.createNote(noteRoot, Date.now());
ok('createNote 同名不覆盖', noteB !== noteA && readFileSync(join(noteRoot, String(noteA)), 'utf8') === '',
  noteA + ' / ' + noteB);
ok('createNote 序号后缀', /-2\.md$/.test(String(noteB)), String(noteB));
rmSync(noteRoot, { recursive: true, force: true });

// ---- 7.17) POST /api/demo：示例数据开关，只改 config 不碰库
const demoOn = await call('POST', '/pulsewright/api/demo', JSON.stringify({ on: true }));
ok('demo 打开 200', demoOn.status === 200 && !!(demoOn.json && demoOn.json.demo === true),
  String(demoOn.status) + ' ' + demoOn.body.slice(0, 120));
const demoPulse = await call('GET', '/pulsewright/api/pulse?range=90');
ok('demo 下 pulse 回 demo:true', !!(demoPulse.json && demoPulse.json.demo === true),
  demoPulse.json && String(demoPulse.json.demo));
ok('demo 下 vault.source 是 demo',
  !!(demoPulse.json && demoPulse.json.vault && demoPulse.json.vault.source === 'demo'),
  demoPulse.json && demoPulse.json.vault && demoPulse.json.vault.source);
ok('demo 下不暴露库路径', !!(demoPulse.json && demoPulse.json.vault && demoPulse.json.vault.path === ''),
  demoPulse.json && demoPulse.json.vault && demoPulse.json.vault.path);
ok('demo 下有 16 篇示例笔记',
  !!(demoPulse.json && demoPulse.json.vault && demoPulse.json.vault.files === 16),
  demoPulse.json && demoPulse.json.vault && demoPulse.json.vault.files);
ok('demo 下不重扫（scan.ms 为 0）',
  !!(demoPulse.json && demoPulse.json.scan && demoPulse.json.scan.ms === 0),
  demoPulse.json && demoPulse.json.scan && demoPulse.json.scan.ms);
ok('demo 下 views 齐全',
  !!(demoPulse.json && demoPulse.json.views && demoPulse.json.views.today && demoPulse.json.views.insight),
  demoPulse.json && demoPulse.json.views && Object.keys(demoPulse.json.views).length);
const demoOff = await call('POST', '/pulsewright/api/demo', JSON.stringify({ on: false }));
ok('demo 关闭 200', demoOff.status === 200 && !!(demoOff.json && demoOff.json.demo === false),
  String(demoOff.status) + ' ' + demoOff.body.slice(0, 120));

// ---- 7.18) POST /api/vault + /api/newnote：真在临时库里建一篇
const vaultRoot = mkdtempSync(join(tmpdir(), 'pw-vault-'));
mkdirSync(join(vaultRoot, '.obsidian'), { recursive: true });
writeFileSync(join(vaultRoot, 'seed.md'), '# seed\n\nhello\n', 'utf8');
const setVault = await call('POST', '/pulsewright/api/vault', JSON.stringify({ path: vaultRoot }));
ok('vault 切换 200', setVault.status === 200 && !!(setVault.json && setVault.json.ok !== false),
  String(setVault.status) + ' ' + setVault.body.slice(0, 120));
const nnOk = await call('POST', '/pulsewright/api/newnote');
ok('newnote 建出文件', !!(nnOk.json && nnOk.json.ok === true && nnOk.json.name),
  String(nnOk.status) + ' ' + nnOk.body.slice(0, 160));
ok('newnote 文件名落在库根',
  !!(nnOk.json && nnOk.json.path && String(nnOk.json.path).indexOf('/') < 0),
  nnOk.json && nnOk.json.path);
ok('newnote 文件真的存在',
  !!(nnOk.json && existsSync(join(vaultRoot, String(nnOk.json.name)))),
  nnOk.json && nnOk.json.name);
await call('POST', '/pulsewright/api/vault', JSON.stringify({ path: '' }));
rmSync(vaultRoot, { recursive: true, force: true });

console.log('routes: ' + pass + ' pass, ' + fail + ' fail');
if (fail) process.exitCode = 1;
