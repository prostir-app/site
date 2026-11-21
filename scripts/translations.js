// Every language against English (check 3 of plans/site.md): its interface strings and
// its pages. A "full" language fails the check on a missing string, a string English
// does not have, placeholders that differ from English, a missing page, a front matter
// key more or less than English, or other heading anchors. A "partial" one is only
// reported.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { load } from 'js-yaml';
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
// Pages: a full language has every English page, each with the same front matter keys
// (the page's texts) and the same heading anchors (links from the app point to them).
const content = new URL('../content/', import.meta.url);
/** @param {URL} dir @param {string} [at] @returns {string[]} */
const pagesIn = (dir, at = '') =>
	existsSync(new URL(at, dir))
		? readdirSync(new URL(at, dir), { withFileTypes: true }).flatMap((e) =>
				e.isDirectory() ? pagesIn(dir, `${at}${e.name}/`) : e.name.endsWith('.md') ? [`${at}${e.name}`] : []
			)
		: [];
/** The front matter and the heading anchors of a page. @param {string} path */
function page(path) {
	const text = readFileSync(path, 'utf8');
	const fm = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';
	const anchors = [...text.matchAll(/^#{2,6} .*\{#([\w-]+)\}\s*$/gm)].map((m) => m[1]).sort();
	return { fm: /** @type {unknown} */ (load(fm)), anchors };
}
/** Where the keys are, one line each: hero.heading, who.items[2].title. @param {unknown} v @returns {string[]} */
const shape = (v, at = '') =>
	Array.isArray(v)
		? v.some((x) => x && typeof x === 'object')
			? v.flatMap((x, i) => shape(x, `${at}[${i}]`))
			: [at]
		: v && typeof v === 'object'
			? Object.entries(v).flatMap(([k, x]) => shape(x, at ? `${at}.${k}` : k))
			: [at];
const english = pagesIn(new URL(`${BASE}/`, content));
for (const code of listLocales().filter((c) => c !== BASE && c !== PSEUDO)) {
	const full = readMessages(code).meta_status === 'full';
	const own = new Set(pagesIn(new URL(`${code}/`, content)));
	const problems = [];
	for (const file of english) {
		if (!own.has(file)) {
			problems.push(`no page: content/${code}/${file}`);
			continue;
		}
		const a = page(fileURLToPath(new URL(`${BASE}/${file}`, content)));
		const b = page(fileURLToPath(new URL(`${code}/${file}`, content)));
		const want = new Set(shape(a.fm));
		const have = new Set(shape(b.fm));
		for (const k of want) if (!have.has(k)) problems.push(`content/${code}/${file}: front matter has no ${k}`);
		for (const k of have) if (!want.has(k)) problems.push(`content/${code}/${file}: front matter ${k} is not in English`);
		if (a.anchors.join() !== b.anchors.join()) problems.push(`content/${code}/${file}: heading anchors differ from English`);
	}
	console.log(`${code} (${full ? 'full' : 'partial'}): ${english.length - problems.filter((p) => p.startsWith('no page')).length} of ${english.length} pages`);
	for (const p of problems) console.log(`  ${p}`);
	if (full && problems.length) failed = true;
}

if (failed) {
	console.error('A full language is incomplete (above).');
	process.exit(1);
}
