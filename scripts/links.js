// Links inside the site (check 5 of plans/site.md, the internal part): every href and src
// of every built page leads to a file in build/, and every #anchor to an id on that page.
// Links to other sites are not fetched here. Fails with each broken link and its page.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../build/', import.meta.url));
const ORIGIN = 'https://prostir.ishawyha.dev';
// Pages that stay on the old site (docs/) until the release day.
const OUTSIDE = new Set(['/privacy.html']);

/** @param {string} dir @returns {string[]} */
function walk(dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});
}

/** The file a site path is served from, or null. */
function fileOf(/** @type {string} */ path) {
	const p = decodeURIComponent(path);
	const candidates = p.endsWith('/') ? [join(build, p, 'index.html')] : [join(build, p), join(build, p, 'index.html')];
	return candidates.find((f) => existsSync(f) && statSync(f).isFile()) ?? null;
}

/** @type {Map<string, Set<string>>} */
const idCache = new Map();
function ids(/** @type {string} */ file) {
	let set = idCache.get(file);
	if (!set) {
		set = new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1] ?? ''));
		idCache.set(file, set);
	}
	return set;
}

const pages = walk(build).filter((f) => f.endsWith('.html'));
const broken = [];
let checked = 0;
for (const page of pages) {
	const html = readFileSync(page, 'utf8').replace(/<template[\s\S]*?<\/template>/g, '');
	const from = `/${relative(build, page).split(sep).join('/')}`.replace(/index\.html$/, '');
	for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
		let url = (m[1] ?? '').replaceAll('&amp;', '&');
		if (url.startsWith(ORIGIN)) url = url.slice(ORIGIN.length) || '/';
		if (/^([a-z]+:|\/\/)/i.test(url) || url === '') continue;
		checked++;
		const [rawPath = '', anchor] = url.split('#');
		const path = rawPath === '' ? from : rawPath.startsWith('/') ? rawPath.split('?')[0] ?? '' : new URL(rawPath, `http://x${from}`).pathname;
		if (OUTSIDE.has(path)) continue;
		const file = fileOf(path);
		if (!file) {
			broken.push(`${from}: ${url} (no such page or file)`);
			continue;
		}
		if (anchor && file.endsWith('.html') && !ids(file).has(decodeURIComponent(anchor))) {
			broken.push(`${from}: ${url} (no #${anchor} there)`);
		}
	}
}
if (broken.length) {
	console.error(`Broken links:\n  ${[...new Set(broken)].join('\n  ')}`);
	process.exit(1);
}
console.log(`links: ${checked} links on ${pages.length} pages lead somewhere`);
