// agent 工具测试：writing_pulse_search / writing_pulse_health / writing_pulse_map
// 用临时库 + 临时 profile，绝不碰真实笔记与真实配置。
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const VAULT = mkdtempSync(join(tmpdir(), 'pw-tools-vault-'));
const PROFILE = mkdtempSync(join(tmpdir(), 'pw-tools-profile-'));
process.env.PULSEWRIGHT_VAULT = VAULT;
process.env.DSH_PROFILE_DIR = PROFILE;
process.env.PULSEWRIGHT_NOWATCH = '1';

process.on('exit', () => {
  try { rmSync(VAULT, { recursive: true, force: true }); } catch (err) { /* ignore */ }
  try { rmSync(PROFILE, { recursive: true, force: true }); } catch (err) { /* ignore */ }
});

import * as m from '../index.js';

let pass = 0;
let fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass += 1; console.log('  ok  ' + name); }
  else { fail += 1; console.log('  FAIL ' + name + (extra !== undefined ? ' :: ' + JSON.stringify(extra) : '')); }
}

// ---- 造一个小库：一篇被链的中心笔记、两篇孤儿、一处断链
mkdirSync(join(VAULT, '.obsidian'), { recursive: true });
mkdirSync(join(VAULT, 'concepts'), { recursive: true });

const body = (s) => s + '\n\n' + '这是一段填充文字，用来把词数撑起来。'.repeat(40);

writeFileSync(join(VAULT, 'hub.md'), [
  '# 知识枢纽',
  'tags: [index]',
  '这里链到 [[散落的想法]] 和 [[另一个孤岛]]，还有一个不存在的 [[不存在的笔记]]。',
  body(''),
].join('\n'), 'utf8');

writeFileSync(join(VAULT, 'concepts', '散落的想法.md'), [
  '# 散落的想法',
  'tags: [idea]',
  '关于向量检索的一些草稿，关键词 embedding 出现过。',
  body(''),
].join('\n'), 'utf8');

writeFileSync(join(VAULT, '另一个孤岛.md'), [
  '# 另一个孤岛',
  'tags: [idea, draft]',
  '没有出链的一篇。',
  body(''),
].join('\n'), 'utf8');

// ---- 工具注册面：三个新工具都在
const names = [];
const ctx = {
  effect(fn) { if (typeof fn === 'function') fn(); return () => {}; },
  locale: { register() {}, bind() { return (k) => k; } },
  slots: { inject(_s, fn) { if (typeof fn === 'function') fn(); return () => {}; }, register() { return () => {}; } },
  webServer: { register() { return () => {}; } },
  tools: { register(def) { names.push(def.name); return () => {}; } },
  inject() { return () => {}; },
};
const mod = m.default && m.default.apply ? m.default : m;
mod.apply(ctx);

ok('注册了 writing_pulse', names.indexOf('writing_pulse') >= 0, names);
ok('注册了 writing_pulse_day', names.indexOf('writing_pulse_day') >= 0, names);
ok('注册了 writing_pulse_search', names.indexOf('writing_pulse_search') >= 0, names);
ok('注册了 writing_pulse_health', names.indexOf('writing_pulse_health') >= 0, names);
ok('注册了 writing_pulse_map', names.indexOf('writing_pulse_map') >= 0, names);
ok('注册了 writing_pulse_think', names.indexOf('writing_pulse_think') >= 0, names);

// ---- 三个工具的工厂函数都能直接构造
for (const fn of ['createSearchTool', 'createHealthTool', 'createMapTool']) {
  ok(fn + ' 是函数', typeof m[fn] === 'function');
  if (typeof m[fn] === 'function') {
    const t = m[fn]();
    ok(fn + ' 有 name/description/parameters/execute',
      typeof t.name === 'string' && typeof t.description === 'string' && !!t.parameters && typeof t.execute === 'function');
    ok(fn + ' 的 output.render 是函数', !!t.output && typeof t.output.render === 'function');
  }
}

// ---- search
const search = m.createSearchTool();
const sTitle = await search.execute({ query: '孤岛' });
ok('search 标题命中', sTitle.total >= 2 && sTitle.notes.some((n) => n.title === '另一个孤岛'), sTitle.notes.map((n) => n.title));
ok('search 返回路径相对库根', sTitle.notes.every((n) => !/^[A-Za-z]:/.test(n.path)), sTitle.notes.map((n) => n.path));

const sBody = await search.execute({ query: 'embedding' });
ok('search 正文命中带片段', sBody.notes.length === 1 && /embedding/i.test(sBody.notes[0].snippet), sBody.notes);
ok('search 正文命中标 where=body', sBody.notes[0].where === 'body', sBody.notes[0]);

const sNone = await search.execute({ query: '这个词库里绝对没有' });
ok('search 无命中返回空', sNone.total === 0 && sNone.notes.length === 0);

const sLimit = await search.execute({ query: '孤岛', limit: 1 });
ok('search limit 生效', sLimit.notes.length === 1 && sLimit.truncated === true, sLimit);

const sBodyOff = await search.execute({ query: 'embedding', body: false });
ok('search body=false 跳过正文', sBodyOff.total === 0, sBodyOff);

// ---- health
const health = m.createHealthTool();
const h = await health.execute({ limit: 5 });
ok('health 返回平均分', typeof h.average === 'number' && h.average >= 0 && h.average <= 100, h.average);
ok('health 返回 A/B/C/D 四项', h.counts && ['A', 'B', 'C', 'D'].every((k) => typeof h.counts[k] === 'number'), h.counts);
ok('health total 与库内非空笔记数一致', h.total === 3, h.total);
ok('health 返回最该补的条目', Array.isArray(h.weak) && h.weak.length > 0);
ok('health 条目有 grade/score/age', h.weak.every((w) => /^[ABCD]$/.test(w.grade) && typeof w.score === 'number' && typeof w.age === 'number'), h.weak[0]);

const hLimited = await health.execute({ limit: 1 });
ok('health limit 生效', hLimited.weak.length === 1);

// ---- map
const map = m.createMapTool();
const mp = await map.execute({ limit: 5 });
ok('map 笔记数正确', mp.notes === 3, mp.notes);
ok('map 目录数正确（根 + concepts）', mp.dirs === 2, mp.dirs);
ok('map 认出断链', mp.breaks >= 1 && mp.dangling.some((b) => b.to === '不存在的笔记'), mp.dangling);
ok('map 断链带来源标题', mp.dangling[0].from === '知识枢纽', mp.dangling[0]);
ok('map 最大目录按词数排', mp.biggest.length === 2 && mp.biggest[0].words >= mp.biggest[1].words, mp.biggest);

// ---- 三个 render 都产出纯文本
for (const [label, tool, value] of [
  ['search', search, sTitle],
  ['health', health, h],
  ['map', map, mp],
]) {
  const out = tool.output.render({}, value);
  ok(label + ' render 返回文本块', Array.isArray(out) && out[0].type === 'text' && typeof out[0].text === 'string' && out[0].text.length > 10);
  ok(label + ' render 文本含中文标签', /[\u4e00-\u9fa5]/.test(out[0].text));
}

// ---- 空 query 必须报错，不能静默返回全库
let threw = false;
try { await search.execute({ query: '   ' }); } catch (err) { threw = true; }
ok('search 空 query 抛错', threw);

console.log('\ntools: ' + pass + ' pass, ' + fail + ' fail');
if (fail) process.exitCode = 1;
