import * as m from '../index.js';

const v = m.resolveVault();
const base = await m.scanVault(v.path, true);
const n0 = base.notes.length;

m.saveSettings({ maxWordsPerNote: 500, scoreCap: 60, weights: { wordsPerPoint: 100 } });
const s1 = await m.scanVault(v.path, true);
const over = s1.notes.filter((n) => n.wordsRaw > 500).slice(0, 3);
console.log('words capped:', over.length > 0, over.map((n) => n.words + '/' + n.wordsRaw).join(' '));
const daily = m.buildDaily(s1.notes);
const scores = Object.values(daily).map((d) => m.scoreOf(d));
console.log('score cap respected:', Math.max.apply(null, scores) <= 60, 'max', Math.max.apply(null, scores));

m.saveSettings({ excludedFolders: '04_来源' });
const s2 = await m.scanVault(v.path, true);
console.log('excludedFolders dropped:', n0 - s2.notes.length, 'left', s2.notes.filter((n) => n.folder === '04_来源').length);

m.saveSettings({ excludedFolders: '', excludeFrontmatter: 'status' });
const s3 = await m.scanVault(v.path, true);
console.log('frontmatter dropped:', n0 - s3.notes.length, 'left with status:', s3.notes.length);
m.saveSettings({ excludeFrontmatter: 'draft' });
const s3b = await m.scanVault(v.path, true);
console.log('absent field is harmless:', s3b.notes.length === n0);
m.saveSettings({ excludeFrontmatter: '' });

m.saveSettings({ retentionDays: 30 });
const daily2 = m.buildDaily(s3.notes);
const keys = Object.keys(daily2).sort();
console.log('retention newest/oldest:', keys[0], keys[keys.length - 1], 'days', keys.length);

m.saveSettings({ retentionDays: 0, excludeFrontmatter: '', maxWordsPerNote: 4000, scoreCap: 120, weights: { wordsPerPoint: 200, note: 4, link: 1.5, revision: 1 } });
const s4 = await m.scanVault(v.path, true);
console.log('restored notes:', s4.notes.length, 'settings now', JSON.stringify(m.loadSettings()));