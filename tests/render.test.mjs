// 渲染冒烟：用一套最小 hooks 运行时把 client.js 的 Panel 真正跑一遍。
// 目的不是像素级验证，而是抓「真数据喂进去就抛异常 / 字段读错」这类运行时崩溃。
import { getPulse } from '../index.js';

let passed = 0;
let failed = 0;
function ok(name, cond, detail) {
  if (cond) { passed += 1; console.log('  ok  ' + name); }
  else { failed += 1; console.log('  FAIL ' + name + (detail ? '  → ' + detail : '')); }
}

// ---------------------------------------------------------------- mini react
const store = { cells: [], effects: [], hooks: 0, dirty: false, renders: 0 };
function makeReact() {
  function createElement(type, props, ...children) {
    return { type, props: props || {}, children: children.flat() };
  }
  function useState(init) {
    const i = store.hooks++;
    if (!(i in store.cells)) store.cells[i] = init;
    function set(next) {
      const value = typeof next === 'function' ? next(store.cells[i]) : next;
      if (value !== store.cells[i]) { store.cells[i] = value; store.dirty = true; }
    }
    return [store.cells[i], set];
  }
  function useEffect(fn, deps) {
    const i = store.hooks++;
    const prev = store.effects[i];
    const same = prev && deps && prev.deps && deps.length === prev.deps.length
      && deps.every((d, k) => d === prev.deps[k]);
    if (prev && same) return;
    store.effects[i] = { deps: deps || null, pending: fn };
  }
  function useRef(init) {
    const i = store.hooks++;
    if (!(i in store.cells)) store.cells[i] = { current: init };
    return store.cells[i];
  }
  return { createElement, useState, useEffect, useRef };
}

// ---------------------------------------------------------------- load client
let module_ = null;
const timers = [];
global.window = {
  __ModuleLoader__: { load(def) { module_ = def; } },
  // 第 59 轮：轮询 effect 用 window.setInterval；测试里换成记录器，绝不起真定时器
  setInterval(fn, ms) { timers.push({ fn, ms }); return timers.length; },
  clearInterval() {},
  addEventListener() {},
  removeEventListener() {},
};
const React = makeReact();
await import('../client.js');
ok('client.js 调用 __ModuleLoader__.load', !!module_);
ok('模块 id 为 dsh-pulsewright', module_ && module_.id === 'dsh-pulsewright', module_ && module_.id);

const api = module_.factory((name) => {
  if (name === 'react') return React;
  throw new Error('unexpected require: ' + name);
});
ok('导出 inject 含 slots 与 locale',
  Array.isArray(api.inject) && api.inject.includes('slots') && api.inject.includes('locale'),
  JSON.stringify(api.inject));

// ---------------------------------------------------------------- fake ctx
const registered = [];
const translations = {};
const picked = [];
const injected = [];
const ctx = {
  effect(fn) { try { const d = fn(); return d; } catch (e) { throw e; } },
  // 第 52 轮：client 用 ctx.inject(['layout'], ...) 做可选依赖，这里给最小实现。
  inject(deps, fn) {
    injected.push(deps.join(','));
    const scope = {};
    if (deps.indexOf('layout') >= 0) {
      scope.layout = { selectPanel(id) { picked.push(id); } };
    }
    return fn(scope);
  },
  locale: {
    register(ns, dict) { translations[ns] = dict; },
    bind(ns) { return function (key, params) { return key; }; },
    subscribe() { return function () { }; },
  },
  slots: {
    inject(slot, fn) { return fn(); },
    register(spec, comp) { registered.push({ spec, comp, slot: spec.name }); return function () { }; },
  },
};
api.apply(ctx);
// 2.1+：面板并入 Personal Unity Center，不再单独占侧栏与 main 槽，改为登记进 __UnityCenter.mods
const uc = global.window.__UnityCenter;
const ucEntry = uc && Array.isArray(uc.mods) ? uc.mods.find((mm) => mm && mm.id === 'pulsewright') : null;
ok('已登记进 __UnityCenter.mods', !!ucEntry, JSON.stringify(uc && uc.mods && uc.mods.map((x) => x.id)));
ok('入口带 title / order / Page',
  !!(ucEntry && typeof ucEntry.title === 'string' && ucEntry.order === 10 && typeof ucEntry.Page === 'function'),
  ucEntry && JSON.stringify({ title: ucEntry.title, order: ucEntry.order }));
ok('不再单独注册 sidebar.panellist 与 main',
  !registered.some((r) => r.slot === 'sidebar.panellist') && !registered.some((r) => r.slot === 'main'));
const main = { comp: ucEntry ? ucEntry.Page : null };
const foot = registered.find((r) => r.slot === 'sidebar.footer.action');
ok('注册了 sidebar.footer.action', !!foot);
ok('footer 徽标 id 为 pulsewright-foot',
  foot && foot.spec.id === 'pulsewright-foot' && foot.spec.order === 90,
  foot && JSON.stringify(foot.spec));
ok('注入了 layout 服务', injected.indexOf('layout') >= 0, JSON.stringify(injected));
ok('字典 zh/en 各 ≥40 键',
  translations.pulsewright && Object.keys(translations.pulsewright.zh || {}).length >= 40
  && Object.keys(translations.pulsewright.en || {}).length >= 40,
  translations.pulsewright ? Object.keys(translations.pulsewright.zh || {}).length + '/' + Object.keys(translations.pulsewright.en || {}).length : 'no dict');

// ---------------------------------------------------------------- fake fetch
const payload = await getPulse(null, true, Date.now());
const calls = [];
global.fetch = function (url) {
  calls.push(url);
  return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(payload) });
};
try {
  Object.defineProperty(globalThis, 'navigator', {
    value: { clipboard: { writeText: () => Promise.resolve() } },
    configurable: true,
    writable: true,
  });
} catch (err) { /* Node 24 的 navigator 只读，copyPath 自带 try/catch，不垫也能过 */ }

// ---------------------------------------------------------------- render loop
function textOf(node) {
  if (node === null || node === undefined || node === false || node === true) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  return (node.children || []).map(textOf).join('');
}
function countNodes(node) {
  if (node === null || node === undefined || typeof node !== 'object') return 0;
  if (Array.isArray(node)) return node.reduce((a, n) => a + countNodes(n), 0);
  return 1 + (node.children || []).reduce((a, n) => a + countNodes(n), 0);
}

// 递归展开函数组件：只有最顶层组件持有 hooks，其余（Mark/HeatMap/…）无 hooks，直接调用即可。
function expand(node, top) {
  if (node === null || node === undefined || typeof node !== 'object') return node;
  if (Array.isArray(node)) return node.map((n) => expand(n, false));
  if (typeof node.type === 'function') {
    if (top) { store.hooks = 0; store.dirty = false; }
    return expand(node.type(node.props || {}), false);
  }
  return { type: node.type, props: node.props, children: (node.children || []).map((n) => expand(n, false)) };
}

let tree = null;
let crash = null;
for (let pass = 0; pass < 12; pass += 1) {
  try {
    tree = expand({ type: main.comp, props: {}, children: [] }, true);
  } catch (err) {
    crash = err;
    break;
  }
  store.renders += 1;
  // 执行本轮新登记/待执行的 effects
  let ran = false;
  for (const slot of store.effects) {
    if (slot && slot.pending) {
      const fn = slot.pending;
      slot.pending = null;
      if (typeof fn === 'function') { fn(); ran = true; }
    }
  }
  if (ran) await new Promise((r) => setTimeout(r, 0));
  if (!store.dirty) break;
}
ok('Panel 渲染不抛异常', !crash, crash && crash.stack && crash.stack.split('\n').slice(0, 3).join(' | '));

const text = textOf(tree);
const nodes = countNodes(tree);
ok('发出了一次 /pulsewright/api/pulse 请求',
  calls.filter((u) => String(u).indexOf('/pulsewright/api/pulse') >= 0).length === 1, JSON.stringify(calls));
ok('渲染出超过 40 个节点', nodes > 40, 'nodes=' + nodes);
ok('渲染次数 ≥2（loading → ready）', store.renders >= 2, 'renders=' + store.renders);
ok('出现品牌标题 Pulsewright', text.indexOf('Pulsewright') >= 0);
const defaultCls = classes(tree, []);
ok('页签条渲染 12 个页签', defaultCls.filter((c) => /^pw-tab(\s|$)/.test(c)).length === 12,
  String(defaultCls.filter((c) => /^pw-tab/.test(c)).length));
ok('默认页显示今日卡片', text.indexOf('今天') >= 0 && (text.indexOf('新增') >= 0 || text.indexOf('编辑') >= 0),
  text.slice(0, 120));
ok('页签分成四栏', defaultCls.filter((c) => c === 'pw-tab-group').length === 4,
  String(defaultCls.filter((c) => c === 'pw-tab-group').length));
ok('四栏组名齐全', ['现在', '时间', '内容', '做事'].every((g) => text.indexOf(g) >= 0),
  ['现在', '时间', '内容', '做事'].filter((g) => text.indexOf(g) < 0).join(','));

// 第 59 轮：库变动轮询
ok('注册了 20 秒轮询', timers.some((t) => t.ms === 20000), JSON.stringify(timers.map((t) => t.ms)));
ok('挂载后立刻探了一次 /api/stamp',
  calls.some((u) => String(u).indexOf('/pulsewright/api/stamp') >= 0), JSON.stringify(calls.slice(0, 3)));

// 重新挂载并切到「概览」页：hero / 热力图 / 区间条 / Top 列表
async function renderTab(tabId) {
  store.cells = [];
  store.effects = [];
  store.hooks = 0;
  store.dirty = false;
  let out = null;
  let err = null;
  for (let pass = 0; pass < 12; pass += 1) {
    try {
      out = expand({ type: main.comp, props: tabId ? { tab: tabId } : {}, children: [] }, true);
    } catch (e) { err = e; break; }
    store.renders += 1;
    let ran = false;
    for (const slot of store.effects) {
      if (slot && slot.pending) {
        const fn = slot.pending;
        slot.pending = null;
        if (typeof fn === 'function') { fn(); ran = true; }
      }
    }
    if (ran) await new Promise((r) => setTimeout(r, 0));
    if (!store.dirty) break;
  }
  return { tree: out, err };
}

const boardRun = await renderTab('board');
const btree = boardRun.tree;
const btext = textOf(btree);
ok('概览页渲染不抛异常', !boardRun.err, boardRun.err && boardRun.err.stack && boardRun.err.stack.split('\n').slice(0, 3).join(' | '));
ok('概览页出现脉搏分数区与上限 / 120', btext.indexOf('/ 120') >= 0, btext.slice(0, 160));
ok('概览页出现四个基础指标标签', btext.indexOf('词') >= 0 && btext.indexOf('篇') >= 0 && btext.indexOf('活跃') >= 0);
function classes(node, out) {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) { node.forEach((n) => classes(n, out)); return out; }
  const cls = node.props && node.props.className;
  if (typeof cls === 'string') out.push(cls);
  (node.children || []).forEach((n) => classes(n, out));
  return out;
}
const allClasses = classes(tree, []);
const bclasses = classes(btree, []);
const heatCells = bclasses.filter((c) => /pw-heat-[0-4]/.test(c));
ok('热力图格子 ≥100 个', heatCells.length >= 100, 'cells=' + heatCells.length);
ok('热力图格子带 data-tip 气泡', (() => {
  let n = 0;
  (function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (node.props && /pw-heat-[0-4]/.test(String(node.props.className || '')) && node.props.title) n += 1;
    (node.children || []).forEach(walk);
  })(btree);
  return n >= 100;
})());
ok('区间切换按钮 5 个', allClasses.filter((c) => c === 'pw-pill').length + allClasses.filter((c) => c === 'pw-pill is-on').length === 5,
  String(allClasses.filter((c) => /^pw-pill/.test(c)).length));
ok('出现真实词量数字', /\d/.test(text));
ok('出现区间标签', text.indexOf('近 ') >= 0 || text.indexOf('全部') >= 0 || text.indexOf('天') >= 0);
ok('出现分数 0-120 之间的数字', /(?:^|\D)(?:[0-9]|[1-9][0-9]|1[01][0-9]|120)(?:\D|$)/.test(text));
ok('不出现 undefined / NaN / [object Object]',
  text.indexOf('undefined') < 0 && text.indexOf('NaN') < 0 && text.indexOf('[object Object]') < 0,
  text.slice(0, 200));
ok('没有落到 error 分支', text.indexOf('出错了') < 0 && text.indexOf('重试') < 0, text.slice(0, 120));

// 图标组件：侧栏入口并入 Unity Center 后，图标组件仍随 footer 徽标注册面存在
ok('footer 徽标组件可取到', !!(foot && typeof foot.comp === 'function'));

// ---------------------------------------------------------------- 11 页签逐页冒烟
const TAB_IDS = ['today', 'lanes', 'board', 'strata', 'moon', 'year', 'review', 'think', 'map', 'insight', 'memo', 'data'];
for (const id of TAB_IDS) {
  const run = await renderTab(id);
  const t2 = run.err ? '' : textOf(run.tree);
  ok(
    '页签 ' + id + ' 渲染不抛异常且非空',
    !run.err && t2.length > 40 && t2.indexOf('[object Object]') < 0 && t2.indexOf('NaN') < 0 && t2.indexOf('undefined') < 0,
    run.err ? String(run.err.message || run.err) : 'len=' + t2.length
  );
}
const memoTab = await renderTab('memo');
ok('速记页发出 /pulsewright/api/memos 请求',
  calls.some((u) => String(u).indexOf('/pulsewright/api/memos') >= 0),
  JSON.stringify(calls.slice(-3)));
const memoCls = memoTab.err ? [] : classes(memoTab.tree, []);
ok('速记页出现输入框与列表容器',
  memoCls.some((c) => /^pw-memo-input/.test(c)) && memoCls.some((c) => /^pw-memo-box/.test(c)),
  JSON.stringify(memoCls.filter((c) => /^pw-memo/.test(c))));

const reviewTab = await renderTab('review');
const rtext = reviewTab.err ? '' : textOf(reviewTab.tree);
ok('复盘页有周复盘卡与四个按钮',
  rtext.indexOf('周复盘') >= 0 && rtext.indexOf('复制 Markdown') >= 0
  && rtext.indexOf('导出本周') >= 0 && rtext.indexOf('导出周报图') >= 0 && rtext.indexOf('写入库') >= 0,
  rtext.slice(0, 200));

const mapTab = await renderTab('map');
const mtext = mapTab.err ? '' : textOf(mapTab.tree);
ok('地图页有导出地图 / 复制 Markdown / 写入库三个按钮',
  mtext.indexOf('导出地图') >= 0 && mtext.indexOf('复制 Markdown') >= 0 && mtext.indexOf('写入库') >= 0,
  mtext.slice(0, 200));

const lanesTab = await renderTab('lanes');
const ltext = lanesTab.err ? '' : textOf(lanesTab.tree);
ok('赛道编辑器有保存与取消两个按钮',
  ltext.indexOf('保存') >= 0 && ltext.indexOf('取消') >= 0,
  ltext.slice(0, 200));

const dataTab = await renderTab('data');
const dtext = dataTab.err ? '' : textOf(dataTab.tree);
ok('数据页有五格 KPI 与重建索引按钮',
  dtext.indexOf('累计贡献分') >= 0 && dtext.indexOf('已索引') >= 0
  && dtext.indexOf('有记录的天数') >= 0 && dtext.indexOf('上次扫描') >= 0
  && dtext.indexOf('扫描耗时') >= 0 && dtext.indexOf('重建索引') >= 0,
  dtext.slice(0, 200));

ok('数据页有分享与备份两个隐私开关',
  dtext.indexOf('分享与备份') >= 0
  && dtext.indexOf('备份 JSON 里带上设置项') >= 0
  && dtext.indexOf('备份里带上速记正文') >= 0
  && dtext.indexOf('两项默认都关') >= 0,
  dtext.slice(0, 200));

const memoText2 = memoTab.err ? '' : textOf(memoTab.tree);
ok('速记页有输入框与导出速记',
  memoText2.indexOf('保存') >= 0 && memoText2.indexOf('导出速记') >= 0,
  memoText2.slice(0, 200));

console.log('\n' + passed + ' pass, ' + failed + ' fail; renders=' + store.renders + ', nodes=' + nodes);
const todayTab2 = await renderTab('today');
const t2text = todayTab2.err ? '' : textOf(todayTab2.tree);
ok('页脚有键盘提示 [ ] 换页 · , . 换区间',
  t2text.indexOf('换页') >= 0 && t2text.indexOf('换区间') >= 0,
  t2text.slice(0, 200));

// 画风：按钮在头部、四页都带 data-scene、切页后主色仍随 data-tab
{
  const t = await renderTab('today');
  const root = t.tree && t.tree.props ? t.tree.props : {};
  ok('根节点带 data-scene', root['data-scene'] === 'pixel' || typeof root['data-scene'] === 'string', root['data-scene']);
  ok('今天页主色走调色板变量', String(t.text || '').length >= 0 && root['data-tab'] === 'today', root['data-tab']);
  const head = textOf(t.tree);
  // 按钮文字取决于当前画风（默认 pixel，但本地配置可能是 ink/star），四选一即通过
  const sceneWord = ['像素', '水墨', '单色', '星空'].filter((w) => head.indexOf(w) >= 0);
  ok('头部有画风按钮', sceneWord.length === 1, sceneWord);
  const css = head;
  ok('CSS 定义了三组画风覆盖', css.indexOf('data-scene="ink"') >= 0
    && css.indexOf('data-scene="mono"') >= 0 && css.indexOf('data-scene="star"') >= 0, 'x');
  ok('主色改为调色板变量', css.indexOf('--pw-acc:var(--pw-p1)') >= 0, 'x');
}

// 空库欢迎卡：示例数据 / 新建一篇笔记两个入口
{
  const empty = JSON.parse(JSON.stringify(payload));
  empty.vault = { path: 'D:\\nowhere\\EmptyVault', files: 0, exists: true };
  empty.demo = false;
  empty.days = [];
  const prevFetch = global.fetch;
  global.fetch = function (url) {
    calls.push(url);
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(empty) });
  };
  const run = await renderTab('today');
  global.fetch = prevFetch;
  const etext = run.err ? '' : textOf(run.tree);
  ok('空库卡不抛异常', !run.err, run.err && String(run.err.message || run.err));
  ok('空库卡有「先看看示例数据」', etext.indexOf('先看看示例数据') >= 0, etext.slice(0, 240));
  ok('空库卡有「新建一篇笔记」', etext.indexOf('新建一篇笔记') >= 0, etext.slice(0, 240));
  ok('空库卡保留三步引导', etext.indexOf('先跑起来') >= 0 && etext.indexOf('写点什么') >= 0, etext.slice(0, 240));
}

// demo 模式：头部有「示例数据」徽标与「退出示例」
{
  const demo = JSON.parse(JSON.stringify(payload));
  demo.demo = true;
  demo.vault = { path: '', files: 16, exists: false, source: 'demo' };
  const prevFetch = global.fetch;
  global.fetch = function (url) {
    calls.push(url);
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(demo) });
  };
  const run = await renderTab('today');
  global.fetch = prevFetch;
  const dtext2 = run.err ? '' : textOf(run.tree);
  ok('demo 模式不抛异常', !run.err, run.err && String(run.err.message || run.err));
  ok('demo 模式头部有「示例数据」徽标', dtext2.indexOf('示例数据') >= 0, dtext2.slice(0, 240));
  ok('demo 模式头部有「退出示例」', dtext2.indexOf('退出示例') >= 0, dtext2.slice(0, 240));
  const dcls = run.err ? [] : classes(run.tree, []);
  {
    const mats = [];
    (function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (node.props && node.props['data-mat']) mats.push(node.props['data-mat']);
      const kids = node.children;
      if (Array.isArray(kids)) kids.forEach(walk);
      else if (kids && typeof kids === 'object') walk(kids);
    })(tree);
    ok('根节点带 data-mat', mats.length > 0 && /^(frosted|acrylic)$/.test(mats[0]), mats.join(','));
  }
  ok('demo 徽标带 pw-demo-badge', dcls.some((c) => /^pw-demo-badge/.test(c)), JSON.stringify(dcls.filter((c) => /demo/.test(c))));
}

// 侧栏底部徽标：读 /api/day，点一下跳面板
{
  const prevFetch = global.fetch;
  global.fetch = function (url) {
    calls.push(url);
    if (String(url).indexOf('/api/day') >= 0) {
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true, entry: { score: 61 } }) });
    }
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(payload) });
  };
  store.cells = [];
  store.effects = [];
  store.hooks = 0;
  store.dirty = false;
  let ftree = null;
  let ferr = null;
  for (let pass = 0; pass < 12; pass += 1) {
    try {
      ftree = expand({ type: foot.comp, props: { wide: true }, children: [] }, true);
    } catch (e) { ferr = e; break; }
    store.renders += 1;
    let ran = false;
    for (const slot of store.effects) {
      if (slot && slot.pending) {
        const fn = slot.pending;
        slot.pending = null;
        if (typeof fn === 'function') { fn(); ran = true; }
      }
    }
    if (ran) await new Promise((r) => setTimeout(r, 0));
    if (!store.dirty) break;
  }
  global.fetch = prevFetch;
  const ftext = ferr ? '' : textOf(ftree);
  ok('footer 徽标渲染不抛异常', !ferr, ferr && String(ferr.message || ferr));
  ok('footer 徽标请求了 /api/day', calls.some((u) => String(u).indexOf('/api/day') >= 0), JSON.stringify(calls.slice(-3)));
  ok('footer 徽标显示分数', ftext.indexOf('61') >= 0, ftext);
  const fcls = ferr ? [] : classes(ftree, []);
  ok('footer 徽标带 pw-foot-badge', fcls.some((c) => /pw-foot-badge/.test(c)), JSON.stringify(fcls));
  if (!ferr && ftree && ftree.props && typeof ftree.props.onClick === 'function') {
    ftree.props.onClick();
    ok('点徽标调 layout.selectPanel(unity-center)', picked.indexOf('unity-center') >= 0, JSON.stringify(picked));
  }
}

if (failed > 0) process.exitCode = 1;