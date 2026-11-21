// Paraglide options shared by the Vite plugin (dev and build) and scripts/prepare.js
// (which compiles once before svelte-check, so a fresh checkout type-checks too).
// Locale from the URL only: English without a prefix, any other language under
// /<code>/. No cookie, no localStorage, no browser language: the site is static and
// never redirects by language.
/** @type {import('@inlang/paraglide-js').CompilerOptions} */
export const PARAGLIDE = {
	project: './project.inlang',
	outdir: './src/lib/paraglide',
	strategy: ['url', 'baseLocale'],
	// Every address ends in / (index.html in a folder), like the routes.
	trailingSlash: 'always',
	outputStructure: 'message-modules',
	emitTsDeclarations: true
};
