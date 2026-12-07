import * as m from '../index.js';

const v = m.resolveVault();
const scan = await m.scanVault(v.path, false);
const notes = Array.isArray(scan) ? scan : (scan && scan.notes) || [];
const g = m.hourGrid(notes);
const vals = [];
for (const r of g.rows) for (const c of r.cells) if (c.words > 0) vals.push(c.words);
vals.sort((a, b) => a - b);
const q = (p) => vals[Math.min(vals.length - 1, Math.floor(vals.length * p))];
console.log('notes', notes.length);
console.log('cells nonzero:', vals.length, 'of 168');
console.log('min', vals[0], 'p25', q(0.25), 'med', q(0.5), 'p75', q(0.75), 'p95', q(0.95), 'max', vals[vals.length - 1]);
console.log('top5', vals.slice(-5));
console.log('peak', JSON.stringify(g.peak), 'total', g.total);
console.log('row totals', g.rows.map((r) => r.words).join(' / '));
