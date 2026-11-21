import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { PARAGLIDE } from './scripts/paraglide.js';

// SITE_MODE=publish builds the site as it goes live: indexable, without the /_kit/
// gallery (scripts/postbuild.js). Any other build is a preview: noindex on every page.
const publish = process.env.SITE_MODE === 'publish';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({ strict: true }),
			paths: { origin: 'https://prostir.ishawyha.dev' },
			prerender: {
				handleHttpError: 'fail',
				handleMissingId: 'fail'
			},
			compilerOptions: { runes: true }
		}),
		paraglideVitePlugin(PARAGLIDE)
	],
	// Files stay files: no data: URLs, which the CSP would refuse for scripts.
	build: { assetsInlineLimit: 0 },
	define: {
		__SITE_PUBLISH__: JSON.stringify(publish)
	}
});
