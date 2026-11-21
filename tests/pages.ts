// Every page in build/, as a path with the trailing slash.
import { readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../build/', import.meta.url));

function walk(dir: string): string[] {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});
}

export const PAGES = walk(build)
	.filter((f) => f.endsWith(`${sep}index.html`))
	.map((f) => `/${relative(build, f).split(sep).slice(0, -1).join('/')}/`.replace('//', '/'))
	.sort();

export const KIT = '/_kit/';
