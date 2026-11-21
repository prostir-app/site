// After `vite build`: with SITE_MODE=publish, takes the /_kit/ gallery (in every
// language) out of build/. The gallery is for development and previews, and the
// accessibility tests run on it.
import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../build/', import.meta.url));

if (process.env.SITE_MODE === 'publish') {
	const dirs = ['', ...readdirSync(build, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)];
	for (const dir of dirs) rmSync(join(build, dir, '_kit'), { recursive: true, force: true });
	console.log('postbuild: /_kit/ left out of the published site');
}
