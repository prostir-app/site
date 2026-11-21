// The day each page's file last changed, from git: data/dates.json, for dateModified in
// the structured data of guides. Generated before every build (the sitemap reads git
// itself); outside git the file is empty and pages carry no date.
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('..', import.meta.url));

/** @param {string} dir @returns {string[]} */
const walk = (dir) =>
	readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.md') ? [join(dir, e.name)] : []));

/** @type {Record<string, string>} */
const dates = {};
for (const file of walk(join(site, 'content'))) {
	const path = relative(site, file);
	try {
		const day = execFileSync('git', ['log', '-1', '--format=%cs', '--', path], { cwd: site, encoding: 'utf8' }).trim();
		if (day) dates[path] = day;
	} catch {
		/* not in git */
	}
}
writeFileSync(new URL('../data/dates.json', import.meta.url), `${JSON.stringify(dates, null, '\t')}\n`);
