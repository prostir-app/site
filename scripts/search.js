// After the build: the search index (Pagefind) of every page that is searchable (its main
// has data-pagefind-body: not the gallery, not a page shown in English as a fallback, not
// the pseudo language), one index per language. The browser loads it only when search
// opens (enhance.js), from /pagefind/. The ready-made search interfaces Pagefind also
// writes are not used, so they are removed.
import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('..', import.meta.url));
const out = join(site, 'build', 'pagefind');

const log = execFileSync(join(site, 'node_modules', '.bin', 'pagefind'), ['--site', 'build'], { cwd: site, encoding: 'utf8' });
const pages = /Indexed (\d+) pages/.exec(log)?.[1];
if (!pages || pages === '0') throw new Error(`Pagefind indexed nothing:\n${log}`);

for (const f of readdirSync(out)) {
	if (/^pagefind-(component-ui|modular-ui|ui|highlight)\./.test(f)) rmSync(join(out, f));
}
console.log(`search: ${pages} pages indexed`);
