// Byte budget of every published page in build/ (check 8 of plans/site.md), gzip sizes:
// scripts up to 5 KB, styles up to 20 KB, the HTML up to 50 KB, and the first screen
// (HTML, styles, scripts, preloaded fonts, pictures that are not lazy) up to 300 KB.
// What loads later counts too, up to 100 KB: the scripts a page names in data-*
// attributes (the scene's hands, the sky, search) and, where search is, Pagefind with
// its WebAssembly. The /_kit/ gallery is not published and not counted.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const KB = 1024;
const BUDGET = { js: 5 * KB, css: 20 * KB, html: 50 * KB, first: 300 * KB, later: 100 * KB };
const build = fileURLToPath(new URL('../build/', import.meta.url));

/** @param {string} dir @returns {string[]} */
function walk(dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});
}

/** Size on the wire: gzip for text, as is for fonts and pictures. */
function wire(/** @type {string} */ file) {
	const data = readFileSync(file);
	return /\.(html|css|js|svg|json|txt|xml)$/.test(file) ? gzipSync(data, { level: 9 }).length : data.length;
}

/** A URL in the page as a file in build/. @param {string} page @param {string} url */
function local(page, url) {
	if (/^(https?:)?\/\//.test(url) || url.startsWith('data:')) return null;
	const path = url.split(/[?#]/)[0] ?? '';
	return path.startsWith('/') ? join(build, path) : join(page, '..', path);
}

const all = (/** @type {string} */ html, /** @type {RegExp} */ re) =>
	[...html.matchAll(re)].map((m) => m.slice(1).find((g) => g !== undefined) ?? '');

const pages = walk(build).filter((f) => f.endsWith('.html') && !relative(build, f).startsWith(`_kit${sep}`));
const failures = [];
const kb = (/** @type {number} */ n) => `${(n / KB).toFixed(1)} KB`;
for (const page of pages) {
	const html = readFileSync(page, 'utf8');
	const files = (/** @type {RegExp} */ re) =>
		all(html, re)
			.map((u) => local(page, u))
			.filter((f) => f !== null);
	const scripts = files(/<script[^>]*\ssrc="([^"]+)"/g);
	const styles = files(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"|<link[^>]*href="([^"]+)"[^>]*rel="stylesheet"/g);
	const fonts = files(/<link[^>]*rel="preload"[^>]*href="([^"]+)"/g);
	const pictures = all(html, /<img([^>]*)>/g)
		.filter((attrs) => !/loading="lazy"/.test(attrs))
		.map((attrs) => local(page, /src="([^"]+)"/.exec(attrs)?.[1] ?? ''))
		.filter((f) => f !== null);
	const sum = (/** @type {string[]} */ list) => list.reduce((n, f) => n + wire(f), 0);
	const lazy = files(/\sdata-[a-z-]+="([^"]+\.js)"/g);
	const pagefind = join(build, 'pagefind');
	let search = 0;
	if (/\sdata-script="/.test(html)) {
		try {
			const wasm = readdirSync(pagefind).filter((f) => f.startsWith('wasm.')).map((f) => wire(join(pagefind, f)));
			search = wire(join(pagefind, 'pagefind.js')) + Math.max(0, ...wasm);
		} catch {
			/* no index in this build */
		}
	}
	const later = sum(lazy) + search;
	const size = { html: wire(page), js: sum(scripts), css: sum(styles) };
	const first = size.html + size.js + size.css + sum(fonts) + sum(pictures);
	const name = `/${relative(build, page).split(sep).join('/')}`;
	console.log(`${name}: HTML ${kb(size.html)}, JS ${kb(size.js)}, CSS ${kb(size.css)}, first screen ${kb(first)}, later ${kb(later)}`);
	for (const key of /** @type {const} */ (['html', 'js', 'css'])) {
		if (size[key] > BUDGET[key]) failures.push(`${name}: ${key.toUpperCase()} ${kb(size[key])} is over ${kb(BUDGET[key])}`);
	}
	if (first > BUDGET.first) failures.push(`${name}: first screen ${kb(first)} is over ${kb(BUDGET.first)}`);
	if (later > BUDGET.later) failures.push(`${name}: what loads later, ${kb(later)}, is over ${kb(BUDGET.later)}`);
}
if (pages.length === 0) failures.push('no pages in build/');
if (failures.length) {
	console.error(`Over budget:\n  ${failures.join('\n  ')}`);
	process.exit(1);
}
