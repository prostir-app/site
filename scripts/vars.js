// Every CSS custom property the site reads, var(--x), is defined somewhere: in the
// generated tokens, in a stylesheet, or set by a script or a style attribute. A misspelt
// or retired token otherwise falls back silently (a skip link with no padding).
//   node scripts/vars.js
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SKIP = new Set(['paraglide', 'node_modules']);

/** @param {string} dir @returns {string[]} */
function files(dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		if (SKIP.has(name)) return [];
		if (statSync(path).isDirectory()) return files(path);
		return ['.svelte', '.css', '.js', '.ts'].includes(extname(name)) ? [path] : [];
	});
}

const used = new Map();
const defined = new Set();
for (const path of [...files(join(ROOT, 'src')), join(ROOT, 'src/app.html')]) {
	const text = readFileSync(path, 'utf8');
	// var(--x) with or without a fallback; a fallback makes it optional
	for (const m of text.matchAll(/var\(\s*--([\w-]+)\s*(,)?/g)) {
		if (m[2]) continue;
		if (!used.has(m[1])) used.set(m[1], path.slice(ROOT.length));
	}
	// --x: in a stylesheet or a style attribute; setProperty('--x'; style:--x
	for (const m of text.matchAll(/(?:^|[\s;{"'])--([\w-]+)\s*:/gm)) defined.add(m[1]);
	for (const m of text.matchAll(/setProperty\(\s*['"`]--([\w-]+)/g)) defined.add(m[1]);
	// a helper that sets one: css(el, '--x', value)
	for (const m of text.matchAll(/\bcss\(\s*[\w.]+,\s*['"`]--([\w-]+)/g)) defined.add(m[1]);
	for (const m of text.matchAll(/style:--([\w-]+)/g)) defined.add(m[1]);
}

const missing = [...used].filter(([name]) => !defined.has(name));
for (const [name, where] of missing) console.error(`vars: --${name} is used (${where}) but never defined`);
if (missing.length) process.exit(1);
console.log(`vars: ${used.size} custom properties used, all defined`);
