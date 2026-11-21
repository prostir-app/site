// After `vite build`: takes out of build/ what must not be published.
//  - The /_kit/ gallery, when SITE_MODE=publish (it is for development and previews).
//  - Scripts no page loads. Pages are built with csr = false, yet SvelteKit still writes
//    its client bundle; nothing loads it, so it would only take space on the server.
import { readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../build/', import.meta.url));
const publish = process.env.SITE_MODE === 'publish';

/** @param {string} dir @returns {string[]} */
function walk(dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});
}

if (publish) rmSync(join(build, '_kit'), { recursive: true, force: true });

const files = walk(build);
const url = (/** @type {string} */ f) => relative(build, f).split(sep).join('/');
const scripts = files.filter((f) => f.endsWith('.js'));
const named = (/** @type {string} */ text, /** @type {string} */ f) => {
	const u = url(f);
	return text.includes(u) || text.includes(u.slice(u.lastIndexOf('/') + 1));
};

// Scripts the pages name, then the scripts those name, until nothing new turns up.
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
	if (used.has(f) || !url(f).startsWith('_app/')) continue;
	rmSync(f);
	removed++;
}
for (const dir of ['_app/immutable/entry', '_app/immutable/nodes', '_app/immutable/chunks']) {
	const path = join(build, dir);
	try {
		if (readdirSync(path).length === 0) rmSync(path, { recursive: true });
	} catch {
		/* not there */
	}
}
console.log(`postbuild: removed ${removed} unused script files${publish ? ' and /_kit/' : ''}`);
