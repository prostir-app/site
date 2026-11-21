// After `vite build`: with SITE_MODE=publish, takes the /_kit/ gallery out of build/.
// The gallery is for development and previews (and the accessibility tests run on it).
import { rmSync } from 'node:fs';

if (process.env.SITE_MODE === 'publish') {
	rmSync(new URL('../build/_kit/', import.meta.url), { recursive: true, force: true });
	console.log('postbuild: /_kit/ left out of the published site');
}
