// After `vite build`: takes out of build/ what must not be published.
//  - Scripts no page loads. Pages are built with csr = false, yet SvelteKit still writes
//    its client bundle when a route has a universal load; nothing loads it.
//  - The UI kit's own scripts (enhance.js, scene.js, sky.js, search.js) go out minified:
//    Vite copies a ?url file as it is, comments and all.
//  - With SITE_MODE=publish, the /_kit/ gallery in every language (it is for development
//    and previews, and the accessibility tests run on it).
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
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
