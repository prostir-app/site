// After `vite build`: takes out of build/ what must not be published.
//  - Scripts no page loads. Pages are built with csr = false, yet SvelteKit still writes
//    its client bundle when a route has a universal load; nothing loads it.
//  - The UI kit's own scripts (enhance.js, scene.js, sky.js, search.js) go out minified:
//    Vite copies a ?url file as it is, comments and all.
//  - With SITE_MODE=publish, the /_kit/ gallery in every language (it is for development
//    and previews, and the accessibility tests run on it).
// And it gives every page its Content Security Policy (plans/site.md section 13), as a
// meta tag: everything from the site itself, no third parties, the search's WebAssembly,
// and the page's own inline scripts (the theme before the first paint) by their hash.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { minify } from 'vite';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../build/', import.meta.url));

/** @param {string} dir @returns {string[]} */
function walk(dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});
}

if (process.env.SITE_MODE === 'publish') {
	const dirs = ['', ...readdirSync(build, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)];
	for (const dir of dirs) rmSync(join(build, dir, '_kit'), { recursive: true, force: true });
	console.log('postbuild: /_kit/ left out of the published site');
}

// The page for a missing address is /404.html on GitHub Pages; it is not a page of its own.
try {
	renameSync(join(build, '404/index.html'), join(build, '404.html'));
	rmSync(join(build, '404'), { recursive: true });
} catch {
	/* built without it */
}

// The pseudo language's titles are longer on purpose (never published): html-validate
// reads this file for the pages under build/xx/ only.
try {
	if (statSync(join(build, 'xx')).isDirectory())
		writeFileSync(join(build, 'xx/.htmlvalidate.json'), `${JSON.stringify({ rules: { 'long-title': 'off' } }, null, '\t')}\n`);
} catch {
	/* no pseudo language in this build */
}

// Scripts the pages name, then the scripts those name, until nothing new turns up.
const files = walk(build);
const url = (/** @type {string} */ f) => relative(build, f).split(sep).join('/');
const scripts = files.filter((f) => f.endsWith('.js') && url(f).startsWith('_app/'));
const named = (/** @type {string} */ text, /** @type {string} */ f) => text.includes(url(f).slice(url(f).lastIndexOf('/') + 1));
const pages = files.filter((f) => f.endsWith('.html')).map((f) => readFileSync(f, 'utf8')).join('\n');
const used = new Set(scripts.filter((f) => named(pages, f)));
for (let grew = true; grew; ) {
	grew = false;
	const text = [...used].map((f) => readFileSync(f, 'utf8')).join('\n');
	for (const f of scripts) {
		if (!used.has(f) && named(text, f)) {
			used.add(f);
			grew = true;
		}
	}
}
let removed = 0;
for (const f of scripts) {
	if (used.has(f)) continue;
	rmSync(f);
	removed++;
}
for (const dir of ['entry', 'nodes', 'chunks']) {
	const path = join(build, '_app/immutable', dir);
	try {
		if (readdirSync(path).length === 0) rmSync(path, { recursive: true });
	} catch {
		/* not there */
	}
}
if (removed) console.log(`postbuild: ${removed} script files no page loads left out`);

for (const f of walk(join(build, '_app/immutable/assets')).filter((f) => f.endsWith('.js'))) {
	const r = await minify(f, readFileSync(f, 'utf8'), { compress: true, mangle: true });
	if (r.errors?.length) throw new Error(`minify ${f}: ${r.errors.map((e) => e.message).join('; ')}`);
	writeFileSync(f, r.code);
}

/** The policy of a page, with the hashes of its inline scripts. */
function policy(/** @type {string} */ html) {
	const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)].map(
		(m) => `'sha256-${createHash('sha256').update(m[1] ?? '').digest('base64')}'`
	);
	return [
		"default-src 'self'",
		`script-src 'self' 'wasm-unsafe-eval' ${[...new Set(hashes)].join(' ')}`.trim(),
		"style-src 'self'",
		"img-src 'self' data:",
		"font-src 'self'",
		"media-src 'self'",
		"connect-src 'self'",
		"worker-src 'self'",
		"object-src 'none'",
		"base-uri 'self'",
		"form-action 'self'"
	].join('; ');
}
let pagesWithPolicy = 0;
for (const f of walk(build).filter((f) => f.endsWith('.html'))) {
	const html = readFileSync(f, 'utf8');
	if (html.includes('http-equiv="Content-Security-Policy"')) continue;
	const at = html.indexOf('<meta name="viewport"');
	if (at < 0) continue;
	const end = html.indexOf('>', at) + 1;
	writeFileSync(f, `${html.slice(0, end)}\n\t\t<meta http-equiv="Content-Security-Policy" content="${policy(html)}">${html.slice(end)}`);
	pagesWithPolicy++;
}
console.log(`postbuild: a Content Security Policy in ${pagesWithPolicy} pages`);

// A name from data/ that was not filled in (%version%, %headsets%) never reaches a page.
const unfilled = walk(build)
	.filter((f) => f.endsWith('.html'))
	.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/%(desktops|os|headsets|family|version)%/g)].map((m) => `${url(f)}: ${m[0]}`));
if (unfilled.length) throw new Error(`postbuild: not filled in:\n${unfilled.join('\n')}`);
