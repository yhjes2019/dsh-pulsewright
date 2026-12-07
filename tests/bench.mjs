// 性能基准：把「打开面板到看见内容」拆成 host 扫描 / 序列化 / 客户端渲染三段计时。
// 用法：node tests/bench.mjs
import { getPulse } from '../index.js';

function ms(t) { return Math.round(t * 10) / 10; }
function now() { return performance.now(); }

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

let module_ = null;
global.window = { __ModuleLoader__: { load(def) { module_ = def; } } };
const React = makeReact();
await import('../client.js');
const api = module_.factory((name) => {
  if (name === 'react') return React;
  throw new Error('unexpected require: ' + name);
});
const registered = [];
api.apply({
  effect(fn) { return fn(); },
  locale: { register() { }, bind() { return function (k) { return k; }; }, subscribe() { return function () { }; } },
  slots: { inject(slot, fn) { return fn(); }, register(spec, comp) { registered.push({ spec, comp }); } },
});
const main = registered.find((r) => r.spec.name === 'main');

// ---------------------------------------------------------------- host 段
const tCold0 = now();
const cold = await getPulse('90', true, Date.now());
const tCold = now() - tCold0;

const tHot0 = now();
await getPulse('90', false, Date.now());
const tHot = now() - tHot0;

const tStr0 = now();
const json = JSON.stringify(cold);
const tStr = now() - tStr0;

const views = cold.views || {};
const sizes = {};
for (const k of Object.keys(views)) sizes[k] = JSON.stringify(views[k]).length;

console.log('== host ==');
console.log('cold scan+payload  ' + ms(tCold) + ' ms   (files=' + cold.vault.files + ', scan=' + cold.scan.ms + 'ms)');
console.log('warm (cache)       ' + ms(tHot) + ' ms');
console.log('JSON.stringify     ' + ms(tStr) + ' ms   (' + (json.length / 1024).toFixed(1) + ' KB)');
console.log('views 分段         ' + Object.keys(sizes).sort((a, b) => sizes[b] - sizes[a])
  .map((k) => k + ':' + (sizes[k] / 1024).toFixed(1) + 'K').join(' '));

// ---------------------------------------------------------------- client 段
global.fetch = function () {
  return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(cold) });
};
try {
  Object.defineProperty(globalThis, 'navigator', {
    value: { clipboard: { writeText: () => Promise.resolve() } },
    configurable: true, writable: true,
  });
} catch (err) { /* ignore */ }

function countNodes(node) {
  if (node === null || node === undefined || typeof node !== 'object') return 0;
  if (Array.isArray(node)) return node.reduce((a, n) => a + countNodes(n), 0);
  return 1 + (node.children || []).reduce((a, n) => a + countNodes(n), 0);
}
function expand(node, top) {
  if (node === null || node === undefined || typeof node !== 'object') return node;
  if (Array.isArray(node)) return node.map((n) => expand(n, false));
  if (typeof node.type === 'function') {
    if (top) { store.hooks = 0; store.dirty = false; }
    return expand(node.type(node.props || {}), false);
  }
  return { type: node.type, props: node.props, children: (node.children || []).map((n) => expand(n, false)) };
}

async function renderTab(tab) {
  store.cells = []; store.effects = []; store.hooks = 0; store.dirty = false;
  const t0 = now();
  let tree = null;
  let passes = 0;
  for (let pass = 0; pass < 12; pass += 1) {
    tree = expand({ type: main.comp, props: { tab }, children: [] }, true);
    passes += 1;
    let ran = false;
    for (const slot of store.effects) {
      if (slot && slot.pending) { const fn = slot.pending; slot.pending = null; if (typeof fn === 'function') { fn(); ran = true; } }
    }
    if (ran) await new Promise((r) => setTimeout(r, 0));
    if (!store.dirty) break;
  }
  return { ms: now() - t0, nodes: countNodes(tree), passes };
}

const TABS = ['today', 'lanes', 'board', 'strata', 'moon', 'year', 'review', 'map', 'insight', 'memo', 'data'];
console.log('== client ==');
let total = 0;
for (const tab of TABS) {
  const r = await renderTab(tab);
  total += r.ms;
  console.log(('  ' + tab).padEnd(12) + ms(r.ms) + ' ms   nodes=' + r.nodes + '  passes=' + r.passes);
}
console.log('11 页签合计        ' + ms(total) + ' ms');

// 单个页签重复渲染（模拟切页签/刷新时的重绘成本）
const rep = await renderTab('moon');
console.log('moon 重绘一次      ' + ms(rep.ms) + ' ms  nodes=' + rep.nodes);
const repB = await renderTab('board');
console.log('board 重绘一次     ' + ms(repB.ms) + ' ms  nodes=' + repB.nodes);


// 冷启动一次的真实链路：host 冷扫 + JSON + 首屏渲染
const chain = await renderTab('today');
console.log('冷启动链路         ' + ms(tCold + tStr + chain.ms) + ' ms  (scan ' + ms(tCold) + ' + stringify ' + ms(tStr) + ' + 首屏 ' + ms(chain.ms) + ')');