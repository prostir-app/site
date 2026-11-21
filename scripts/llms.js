// llms.txt (llmstxt.org) after the build: every page in every language, its address and
// one sentence, read from the pages as built. Pages shown in English for want of a
// translation, the pseudo language, the component gallery and the 404 page are left out.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../build/', import.meta.url));
const ORIGIN = 'https://prostir.ishawyha.dev';

/** @param {string} dir @returns {string[]} */
const walk = (dir) =>
	readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});
const decode = (/** @type {string} */ s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/** @type {Map<string, { title: string, description: string, url: string }[]>} */
const byLanguage = new Map();
for (const f of walk(build).filter((f) => f.endsWith('index.html'))) {
	const path = `/${relative(build, f).split(sep).join('/').replace(/index\.html$/, '')}`;
	if (/^\/(xx\/|([a-z]{2}\/)?_kit\/)/.test(path)) continue;
	const html = readFileSync(f, 'utf8');
	if (/\sdata-content(?=[\s>=])/.test(html)) continue;
	const lang = /<html lang="([^"]+)"/.exec(html)?.[1] ?? 'en';
	const list = byLanguage.get(lang) ?? [];
	list.push({
		title: decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? path),
		description: decode(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? ''),
		url: new URL(path, ORIGIN).href
	});
	byLanguage.set(lang, list);
}

const home = byLanguage.get('en')?.find((p) => p.url === `${ORIGIN}/`);
const out = ['# Prostir', '', `> ${home?.description ?? ''}`, ''];
const order = [...byLanguage.keys()].sort((a, b) => (a === 'en' ? -1 : b === 'en' ? 1 : a.localeCompare(b)));
for (const lang of order) {
	const own = JSON.parse(readFileSync(new URL(`../messages/${lang}.json`, import.meta.url), 'utf8'));
	out.push(`## ${own.meta_language_name ?? lang}`, '');
	for (const p of (byLanguage.get(lang) ?? []).sort((a, b) => a.url.localeCompare(b.url))) out.push(`- [${p.title}](${p.url}): ${p.description}`);
	out.push('');
}
writeFileSync(join(build, 'llms.txt'), out.join('\n'));
console.log(`llms: ${[...byLanguage.values()].flat().length} pages in llms.txt`);
