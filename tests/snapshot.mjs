// 把 client.js 的 Panel 离屏渲染成一张静态 HTML，用于在浏览器里目检真实观感。
// 用法：node tests/snapshot.mjs <tab> [--demo]  →  D:/Temp/pw-panel-<tab>.html
import { writeFileSync, mkdirSync } from 'node:fs';
import { getPulse, demoPayload as demoPayloadOf } from '../index.js';

const store = { cells: [], effects: [], hooks: 0, dirty: false };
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
const api = module_.factory((name) => (name === 'react' ? React : null));

const registered = [];
api.apply({
  effect(fn) { fn(); },
  locale: { register() { }, bind() { return null; }, subscribe() { return () => { }; } },
  slots: { inject: (s, fn) => fn(), register: (spec, comp) => { registered.push({ spec, comp }); return () => { }; } },
});
const main = registered.find((r) => r.spec.name === 'main');

const DEMO = process.argv.indexOf('--demo') >= 0;
// 区间：默认跟着面板走「自动」，截图目检时常要固定一档（--range=90）
const RANGE = (process.argv.find((a) => a.indexOf('--range=') === 0) || '').slice(8) || null;
const payload = DEMO
  ? demoPayloadOf(RANGE || '90', Date.now())
  : await getPulse(RANGE, true, Date.now());
// 按需接口（周复盘 / 单月月相 / 标签下笔记）走真函数，别让页面拿到 payload 当响应
const _mod = await import('../index.js');
const _bundle = DEMO ? _mod.demoBundle(Date.now()) : null;
const _v = DEMO ? { path: '' } : _mod.resolveVault();
const _scanned = DEMO ? { notes: _bundle.notes } : await _mod.scanVault(_v.path, false);
const _notes = _scanned.notes || [];
const _daily = DEMO ? _bundle.daily : _mod.buildDaily(_notes);
function routeOf(u) {
  const m = u.match(/offset=(-?\d+)/);
  const off = m ? Number(m[1]) : 0;
  if (u.indexOf('/api/week') >= 0) return Object.assign({ ok: true }, _mod.weekReport(_notes, _daily, off, Date.now()));
  if (u.indexOf('/api/moon') >= 0) return Object.assign({ ok: true }, _mod.moonMonthAt(_daily, off, Date.now()));
  if (u.indexOf('/api/tag') >= 0) {
    const tag = (u.match(/tag=([^&]*)/) || [])[1] || '';
    const list = _mod.notesByTag(_notes, decodeURIComponent(tag), 40);
    return { ok: true, tag, total: list.length, notes: list };
  }
  return payload;
}
global.fetch = (url) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(routeOf(String(url))) });

function expand(node, top) {
  if (node === null || node === undefined || typeof node !== 'object') return node;
  if (Array.isArray(node)) return node.map((n) => expand(n, false));
  if (typeof node.type === 'function') {
    if (top) { store.hooks = 0; store.dirty = false; }
    return expand(node.type(node.props || {}), false);
  }
  return { type: node.type, props: node.props, children: (node.children || []).map((n) => expand(n, false)) };
}

const TAB = (process.argv[2] || 'today').replace(/[^a-z]/g, '') || 'today';
let tree = null;
for (let pass = 0; pass < 12; pass += 1) {
  tree = expand({ type: main.comp, props: { tab: TAB }, children: [] }, true);
  let ran = false;
  for (const slot of store.effects) {
    if (slot && slot.pending) { const fn = slot.pending; slot.pending = null; fn(); ran = true; }
  }
  if (ran) await new Promise((r) => setTimeout(r, 0));
  if (!store.dirty) break;
}

const VOID = new Set(['br', 'hr', 'img', 'input', 'meta', 'link']);
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
// React object style -> CSS text, so the snapshot keeps inline widths/heights.
const UNITLESS = new Set(['opacity', 'zIndex', 'flex', 'flexGrow', 'flexShrink', 'fontWeight', 'lineHeight', 'order', 'zoom', 'gridColumn', 'gridRow', 'columnCount']);
function cssFromStyle(v) {
  if (typeof v === 'string') return v;
  const out = [];
  for (const [k, raw] of Object.entries(v || {})) {
    if (raw === null || raw === undefined) continue;
    let p = String(k).replace(/^(webkit|moz|ms)([A-Z])/, (_, a, b) => '-' + a.toLowerCase() + b.toLowerCase());
    if (!p.startsWith('--')) p = p.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    const val = typeof raw === 'number' && !UNITLESS.has(k) ? raw + 'px' : String(raw);
    out.push(p + ':' + val);
  }
  return out.join(';');
}

// React 会把 SVG 的驼峰属性名转成连字符（strokeWidth -> stroke-width），这里手写序列化必须照做，
// 否则快照里的 <path> 一条 stroke 都没有，看起来像图标丢了。
const SVG_ATTR = {
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  strokeDasharray: 'stroke-dasharray',
  strokeDashoffset: 'stroke-dashoffset',
  strokeOpacity: 'stroke-opacity',
  fillOpacity: 'fill-opacity',
  fillRule: 'fill-rule',
  clipRule: 'clip-rule',
  stopColor: 'stop-color',
  stopOpacity: 'stop-opacity',
  strokeMiterlimit: 'stroke-miterlimit',
  textAnchor: 'text-anchor',
  dominantBaseline: 'dominant-baseline',
  fontFamily: 'font-family',
  fontSize: 'font-size',
  fontWeight: 'font-weight',
  letterSpacing: 'letter-spacing',
  // pathLength / viewBox / preserveAspectRatio 在 SVG 规范里本来就是驼峰，保持原样
};
function attrs(props) {
  const out = [];
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'children' || typeof v === 'function') continue;
    if (k === 'style') { out.push('style="' + esc(cssFromStyle(v)) + '"'); continue; }
    if (typeof v === 'object') continue;
    if (k === 'className') out.push('class="' + esc(v) + '"');
    else out.push((SVG_ATTR[k] || k) + '="' + esc(v) + '"');
  }
  return out.length ? ' ' + out.join(' ') : '';
}
function html(node) {
  if (node === null || node === undefined || node === false || node === true) return '';
  if (typeof node === 'string' || typeof node === 'number') return esc(node);
  if (Array.isArray(node)) return node.map(html).join('');
  const tag = typeof node.type === 'string' ? node.type : 'div';
  // <style>/<script> 里的文本是 CSS/JS，不是 HTML 文本节点：转义会把属性选择器里的引号
  // 变成 &quot;，CSS 解析器看到的是非法选择器，整条规则被丢弃（画风覆盖曾因此静默失效）。
  const raw = tag === 'style' || tag === 'script';
  const inner = raw
    ? (node.children || []).map((c) => (typeof c === 'string' ? c : html(c))).join('')
    : (node.children || []).map(html).join('');
  if (VOID.has(tag)) return '<' + tag + attrs(node.props) + '>';
  return '<' + tag + attrs(node.props) + '>' + inner + '</' + tag + '>';
}

const body = html(tree);
const page = '<!doctype html><meta charset="utf-8"><title>Pulsewright 面板预览</title>'
  + '<style>html,body{margin:0;padding:0;background:#fff;font-family:system-ui,"Segoe UI","Microsoft YaHei",sans-serif;}'
  + '@media (prefers-color-scheme:dark){html,body{background:#15171c;}}'
  + '.stage{max-width:980px;margin:0 auto;padding:24px 28px 40px;}</style>'
  + '<div class="stage">' + body + '</div>';

mkdirSync('D:/Temp', { recursive: true });
const OUT = 'D:/Temp/pw-panel-' + TAB + '.html';
writeFileSync(OUT, page, 'utf8');
console.log('wrote ' + OUT + '  bytes=' + page.length + '  nodes≈' + (body.match(/</g) || []).length);