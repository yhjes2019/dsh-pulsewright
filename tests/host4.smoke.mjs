import * as m from '../index.js';

const t0 = Date.now();
const p = await m.getPulse('90', false);
const ms = Date.now() - t0;
const bytes = Buffer.byteLength(JSON.stringify(p));
console.log('pulse bytes:', bytes, 'in', ms + 'ms');

const parts = Object.entries(p).map(([k, v]) => [k, Buffer.byteLength(JSON.stringify(v))]);
parts.sort((a, b) => b[1] - a[1]);
console.log('top keys:', parts.slice(0, 6).map((x) => x[0] + '=' + x[1]).join(' '));
const _v0 = m.resolveVault();
const _s0 = await m.scanVault(_v0.path, false);
const _d0 = m.buildDaily(_s0.notes);
const mo = [m.moonMonthAt(_d0, -2, Date.now()), m.moonMonthAt(_d0, -1, Date.now()), m.moonMonthAt(_d0, 0, Date.now())];
console.log('moon bytes:', Buffer.byteLength(JSON.stringify(mo)), 'payload.views.moon:', p.views.moon === undefined ? 'absent(ok)' : 'present');
console.log('moon months:', mo.length, 'first cells:', mo[0].cells.length, 'last:', mo[mo.length - 1].cells.length);
console.log('moon sample:', JSON.stringify(mo[mo.length - 1].cells.slice(0, 3)));
console.log('moon meta:', JSON.stringify({ label: mo[mo.length - 1].label, lead: mo[mo.length - 1].lead, days: mo[mo.length - 1].days }));

const rv = p.views.review;
console.log('review:', rv ? JSON.stringify({ title: rv.title, daysAgo: rv.daysAgo, pool: rv.pool, words: rv.words, lead: (rv.lead || '').slice(0, 40) }) : null);

const rh = p.views.rhythm;
console.log('rhythm:', JSON.stringify({ windowDays: rh.windowDays, gapMin: rh.gapMin, activeDays: rh.activeDays, totalSessions: rh.totalSessions, totalMinutes: rh.totalMinutes, deepDays: rh.deepDays, avgSessions: rh.avgSessions, avgMinutes: rh.avgMinutes, best: rh.best }));
console.log('rhythm days tail:', JSON.stringify(rh.days.slice(-3)));

// 全文检索：找一个只出现在正文里的词
const v = m.resolveVault();
const scanned = await m.scanVault(v.path, false);
const notes = scanned.notes;
console.log('notes:', notes.length, 'body attached:', notes.filter((n) => typeof n.body === 'string').length);
console.log('body enumerable leak:', JSON.stringify(notes[0]).includes('"body"'));
for (const q of ['插件', '知网', '肖邦']) {
  const hits = m.searchNotes(notes, q, 5);
  const where = {};
  for (const x of hits) where[x.where] = (where[x.where] || 0) + 1;
  console.log('search', q, '=>', hits.length, JSON.stringify(where), 'first:', hits[0] && (hits[0].where + ' | ' + hits[0].title + ' | ' + String(hits[0].snippet).slice(0, 50)));
  const noBody = m.searchNotes(notes, q, 5, { body: false });
  console.log('   body:false =>', noBody.length);
}
