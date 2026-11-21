// Interface strings of every language against English (check 3 of plans/site.md, the
// messages part; pages, the changelog and the local API join with their content).
// A "full" language fails the check on a missing string, a string English does not
// have, or placeholders that differ from English. A "partial" one is only reported.
import { BASE, PSEUDO, listLocales, readMessages } from './locales.js';

const en = readMessages(BASE);
const keys = Object.keys(en).filter((k) => k !== '$schema');
/** Placeholders like {count} in a message, as a sorted list. @param {unknown} v */
const params = (v) => [...new Set(JSON.stringify(v).match(/\{[^}"]*\}/g) ?? [])].sort().join(' ');

let failed = false;
for (const code of listLocales().filter((c) => c !== BASE && c !== PSEUDO)) {
	const msgs = readMessages(code);
	const full = msgs.meta_status === 'full';
	const problems = [
		...keys.filter((k) => !(k in msgs)).map((k) => `missing: ${k}`),
		...Object.keys(msgs)
			.filter((k) => k !== '$schema' && !keys.includes(k))
			.map((k) => `not in English: ${k}`),
		...keys
			.filter((k) => k in msgs && params(msgs[k]) !== params(en[k]))
			.map((k) => `placeholders differ: ${k} (${params(msgs[k]) || 'none'} instead of ${params(en[k]) || 'none'})`)
	];
	const done = keys.filter((k) => k in msgs).length;
	console.log(`${code} (${full ? 'full' : 'partial'}): ${done} of ${keys.length} strings`);
	for (const p of problems) console.log(`  ${p}`);
	if (full && problems.length) failed = true;
}
if (failed) {
	console.error('A full language is incomplete (above).');
	process.exit(1);
}
