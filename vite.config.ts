import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { PARAGLIDE } from './scripts/paraglide.js';
import { markdown } from './scripts/markdown.js';

// SITE_MODE=publish builds the site as it goes live: indexable, without the /_kit/
// gallery (scripts/postbuild.js). Any other build is a preview: noindex on every page.
const publish = process.env.SITE_MODE === 'publish';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({ strict: true }),
			paths: { origin: 'https://prostir.ishawyha.dev', relative: false },
			// Pages written in Markdown, content/<code>/ (scripts/markdown.js).
			extensions: ['.svelte', '.md'],
			preprocess: markdown(),
			prerender: {
				// The privacy policy stays at its old address (docs/) until the release.
				handleHttpError: ({ path, message }) => {
					if (path === '/privacy.html' || path === '/privacy.html/') return;
					throw new Error(message);
				},
				handleMissingId: 'fail'
			}
		}),
		paraglideVitePlugin(PARAGLIDE)
	],
	// Files stay files: no data: URLs, which the CSP would refuse for scripts.
	build: { assetsInlineLimit: 0 },
	define: {
		__SITE_PUBLISH__: JSON.stringify(publish)
	}
});
