// Check 10 of plans/site.md, the style part: the look comes from the tokens
// (src/lib/ui/tokens/, from the window themes and web.toml), and only the UI kit has
// styles.
//  - In the kit's styles: no font size in rem or px, no font weight as a number and no
//    colour written out (#hex, rgb(), hsl()): each is a token, var(--text-*),
//    var(--weight-*), var(--color-*). The tokens and the font files are where they live.
//  - Pages (src/routes/) and content (content/): no <style> and no style="...".
//  - Content uses only the components the kit gives it (src/lib/ui/content.ts).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('..', import.meta.url));
/** @param {string} dir @returns {string[]} */
const walk = (dir) =>
	readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return name === 'paraglide' || name === 'tokens' ? [] : statSync(path).isDirectory() ? walk(path) : [path];
	});
const problems = [];
const where = (/** @type {string} */ file, /** @type {string} */ text, /** @type {number} */ index) =>
	`${relative(site, file)}:${text.slice(0, index).split('\n').length}`;

const RAW = [
	[/font-size:\s*[\d.]+(rem|px)\b/g, 'a font size: use var(--text-*)'],
	[/font-weight:\s*\d+/g, 'a font weight: use var(--weight-*)'],
	[/(?<![\w-])#[0-9a-fA-F]{3,8}\b(?![\w-])/g, 'a colour: use var(--color-*)'],
	[/\b(rgb|rgba|hsl|hsla)\(/g, 'a colour: use var(--color-*)']
];
for (const file of walk(join(site, 'src/lib/ui')).filter((f) => /\.(svelte|css)$/.test(f) && !f.endsWith('fonts.css'))) {
	const text = readFileSync(file, 'utf8');
	const styles = file.endsWith('.css') ? [{ body: text, at: 0 }] : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => ({ body: m[1] ?? '', at: (m.index ?? 0) + m[0].indexOf('>') + 1 }));
	for (const { body, at } of styles) {
		for (const [re, what] of RAW) {
			for (const m of body.matchAll(/** @type {RegExp} */ (re))) problems.push(`${where(file, text, at + (m.index ?? 0))}: ${what} (${m[0]})`);
		}
	}
}

const kit = new Set([...readFileSync(join(site, 'src/lib/ui/content.ts'), 'utf8').matchAll(/as (\w+) \}/g)].map((m) => m[1]));
for (const file of [...walk(join(site, 'src/routes')), ...walk(join(site, 'content'))].filter((f) => /\.(svelte|md)$/.test(f))) {
	const text = readFileSync(file, 'utf8');
	for (const m of text.matchAll(/<style\b|\sstyle="/g)) problems.push(`${where(file, text, m.index ?? 0)}: styles belong to the UI kit, not to a page`);
	if (file.endsWith('.md')) {
		const body = text.replace(/^---[\s\S]*?\n---/, '').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
		for (const m of body.matchAll(/<([A-Z]\w*)/g)) {
			if (!kit.has(m[1] ?? '')) problems.push(`${relative(site, file)}: <${m[1]}> is not a component content may use (src/lib/ui/content.ts)`);
		}
	}
}

for (const p of problems) console.error(`style: ${p}`);
if (problems.length) process.exit(1);
console.log('style: the kit uses tokens; pages and content have no styles of their own');
