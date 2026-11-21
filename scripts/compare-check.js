// The comparison's data (data/compare.json) has the right shape: a cell per product in
// every row, known values, notes and row names that exist in English messages, sources
// that are https addresses. Once "draft" is false, every cell of another product needs
// its source, and none is "fill"; while it is a draft, those are only counted.
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../data/compare.json', import.meta.url), 'utf8'));
const en = JSON.parse(readFileSync(new URL('../messages/en.json', import.meta.url), 'utf8'));
const VALUES = new Set(['yes', 'partial', 'no', 'unknown', 'fill']);
const problems = [];
let unsourced = 0;

const ids = data.products.map((/** @type {{ id: string }} */ p) => p.id);
if (new Set(ids).size !== ids.length) problems.push('two products with one id');
const rows = new Set();
for (const r of data.rows) {
	if (rows.has(r.id)) problems.push(`two rows with the id ${r.id}`);
	rows.add(r.id);
	if (!(`compare_row_${r.id}` in en)) problems.push(`${r.id}: no compare_row_${r.id} in messages/en.json`);
	if (r.cells.length !== ids.length) problems.push(`${r.id}: ${r.cells.length} cells for ${ids.length} products`);
	r.cells.forEach((/** @type {unknown} */ c, /** @type {number} */ i) => {
		const at = `${r.id}/${ids[i]}`;
		/** @type {{ v?: unknown, note?: unknown, src?: unknown }} */
		const x = typeof c === 'string' ? { v: c } : Array.isArray(c) ? { v: c[0], note: c[1] ?? undefined } : /** @type {object} */ (c);
		if (typeof x.v !== 'string' || !VALUES.has(x.v)) problems.push(`${at}: the value "${x.v}" is not one of ${[...VALUES].join(', ')}`);
		if (x.note !== undefined && !(`compare_note_${x.note}` in en)) problems.push(`${at}: no compare_note_${x.note} in messages/en.json`);
		if (x.src !== undefined && !(typeof x.src === 'string' && x.src.startsWith('https://'))) problems.push(`${at}: the source is not an https address`);
		if (i === 0) return;
		if (!x.src || x.v === 'fill') {
			unsourced++;
			if (!data.draft) problems.push(`${at}: ${x.v === 'fill' ? 'not checked' : 'no source'}`);
		}
	});
}

for (const p of problems) console.error(`compare: ${p}`);
if (problems.length) process.exit(1);
console.log(`compare: ${data.rows.length} rows of ${ids.length} products${data.draft ? `, a draft: ${unsourced} cells of other products without a checked source` : ''}`);
