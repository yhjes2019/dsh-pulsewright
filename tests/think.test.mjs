// think + AI 的纯函数测试：临时库 + 临时 profile，不发任何网络请求。
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const VAULT = mkdtempSync(join(tmpdir(), 'pw-think-vault-'));
const PROFILE = mkdtempSync(join(tmpdir(), 'pw-think-profile-'));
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

const NOW = Date.UTC(2026, 11, 27, 4, 0, 0);
const DAY = 86400000;

mkdirSync(join(VAULT, '.obsidian'), { recursive: true });

// 一篇带问句 / TODO 的旧笔记
writeFileSync(join(VAULT, '旧笔记.md'), [
  '# 旧笔记',
  'tags: [idea, writing]',
  '这个功能到底要不要做？',
  'TODO 回头再查一下这个接口',
  '已经写完的普通句子。',
].join('\n'), 'utf8');

// 一篇断头笔记（词数少、很久没动）
writeFileSync(join(VAULT, '断头.md'), [
  '# 断头',
  'tags: [idea]',
  '只写了个开头。',
].join('\n'), 'utf8');

// 一篇刚写的长笔记（不算断头）
writeFileSync(join(VAULT, '新笔记.md'), [
  '# 新笔记',
  'tags: [idea, fresh]',
  '今天刚写的内容，还热乎。'.repeat(20),
].join('\n'), 'utf8');

const notes = [
  {
    path: '旧笔记.md', title: '旧笔记', words: 40, folder: '', tags: ['idea', 'writing'],
    mtimeMs: NOW - 20 * DAY, createdMs: NOW - 25 * DAY,
  },
  {
    path: '断头.md', title: '断头', words: 8, folder: '', tags: ['idea'],
    mtimeMs: NOW - 10 * DAY, createdMs: NOW - 10 * DAY,
  },
  {
    path: '新笔记.md', title: '新笔记', words: 200, folder: 'concepts', tags: ['idea', 'fresh'],
    mtimeMs: NOW - 0.2 * DAY, createdMs: NOW - 0.2 * DAY,
  },
];
notes[0].body = '这个功能到底要不要做？\nTODO 回头再查一下这个接口\n已经写完的普通句子。\n';
notes[1].body = '只写了个开头。\n';
notes[2].body = '今天刚写的内容，还热乎。\n';

// ---- 悬而未决
const open = m.openQuestions(notes, NOW, { limit: 10 });
ok('openQuestions 找到问句和 TODO 两行', open.length === 2, open);
ok('问句 kind=question', open.some((x) => x.kind === 'question' && x.text.indexOf('要不要做') >= 0), open);
ok('TODO kind=todo', open.some((x) => x.kind === 'todo' && /查一下这个接口/.test(x.text)), open);
ok('普通句子不算', !open.some((x) => x.text.indexOf('已经写完') >= 0), open);
ok('带 daysAgo', open.every((x) => x.daysAgo === 20), open);

// ---- 断头笔记
const drafts = m.draftNotes(notes, NOW, { limit: 10, maxWords: 30, minAgeDays: 2 });
ok('断头笔记只收旧的短笔记', drafts.length === 1 && drafts[0].title === '断头', drafts);
ok('刚写的不算断头', !drafts.some((d) => d.title === '新笔记'));
ok('太长的笔记不算断头', !drafts.some((d) => d.title === '旧笔记'));

// ---- 主题流向
const mom = m.tagMomentum(notes, NOW, { windowDays: 30, limit: 5 });
ok('momentum 有 rising 数组', !!mom && Array.isArray(mom.rising) && Array.isArray(mom.falling), mom);
ok('idea 出现在流向里', [...mom.rising, ...mom.falling].some((r) => r.tag === 'idea'), mom);

// ---- thinkView
const tv = m.thinkView(notes, NOW);
ok('thinkView 三段齐全', Array.isArray(tv.open) && Array.isArray(tv.drafts) && !!tv.momentum, Object.keys(tv));

// ---- buildAiContext
const daily = {};
daily[m.dayKeyOf(NOW)] = { words: 200, notes: 1, links: 2, revisions: 1 };
const ctxText = m.buildAiContext(notes, daily, NOW, { period: 'week', withTitles: true });
ok('AI 上下文含数字段落', ctxText.indexOf('## 数字') >= 0, ctxText.slice(0, 80));
ok('AI 上下文含最近笔记标题', ctxText.indexOf('最近动过的笔记') >= 0 && ctxText.indexOf('新笔记') >= 0);
ok('AI 上下文含悬而未决', ctxText.indexOf('悬而未决') >= 0);
const ctxNoTitles = m.buildAiContext(notes, daily, NOW, { period: 'month', withTitles: false });
ok('withTitles=false 不带标题', ctxNoTitles.indexOf('最近动过的笔记') < 0 && ctxNoTitles.indexOf('断头笔记（写了个头') < 0);

// ---- parseAiQuestions
const q1 = m.parseAiQuestions('["这个问题怎么答？","第二个问题？","第三个？"]');
ok('parseAiQuestions 解析 JSON 数组', q1.length === 3 && q1[0] === '这个问题怎么答？', q1);
const q2 = m.parseAiQuestions('```json\n["一是什么问题","二是什么问题","三是什么问题"]\n```');
ok('parseAiQuestions 解析代码块', q2.length === 3 && q2[1] === '二是什么问题', q2);
const q3 = m.parseAiQuestions('1. 第一个问题是什么\n2. 第二个问题是什么\n3. 第三个问题是什么');
ok('parseAiQuestions 按行兜底', q3.length === 3 && q3[0] === '第一个问题是什么' || /第一个问题/.test(q3[0]), q3);

// ---- AI 配置：key 只进 config.json，公开视图只给尾号
const pub0 = m.aiPublicConfig();
ok('未配置时 ready=false', pub0.ready === false && pub0.hasKey === false, pub0);
ok('预设包含 deepseek / openai / ollama / custom', ['deepseek', 'openai', 'ollama', 'custom'].every((id) => pub0.presets.some((p) => p.id === id)));
const pub1 = m.aiSaveConfig({ baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat', apiKey: 'sk-test-123456' });
ok('保存后 hasKey=true 且只露尾号', pub1.hasKey === true && pub1.keyTail === '3456', pub1);
ok('公开配置不含完整 key', JSON.stringify(pub1).indexOf('sk-test-123456') < 0, pub1);
ok('ready=true', pub1.ready === true);
const rawCfg = readFileSync(join(PROFILE, 'pulsewright-data', 'config.json'), 'utf8');
ok('key 落在本机 config.json', rawCfg.indexOf('sk-test-123456') >= 0);
const pub2 = m.aiSaveConfig({ model: 'deepseek-reasoner' });
ok('只改 model 不清 key', pub2.hasKey === true && pub2.model === 'deepseek-reasoner', pub2);
const pub3 = m.aiSaveConfig({ clearKey: true });
ok('clearKey 清掉 key', pub3.hasKey === false, pub3);
const pub4 = m.aiSaveConfig({ baseUrl: 'http://127.0.0.1:11434/v1', model: 'qwen2.5:7b', clearKey: true });
ok('本机地址不需要 key 也 ready', pub4.ready === true && pub4.hasKey === false, pub4);

// ---- 未配置时 aiChat 直接报错，不发请求
m.aiSaveConfig({ baseUrl: '', model: '', clearKey: true });
let errCode = '';
try { await m.aiChat([{ role: 'user', content: 'hi' }]); } catch (err) { errCode = err && err.code; }
ok('未配置 aiChat 抛 ai-not-configured', errCode === 'ai-not-configured', errCode);

console.log('\n' + (fail === 0 ? 'ALL PASS' : 'FAILED') + '  pass=' + pass + ' fail=' + fail);
if (fail > 0) process.exit(1);
