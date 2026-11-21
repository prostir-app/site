// Every page of the site, with the languages it really exists in. Layout reads it for the
// fallback notice, canonical and hreflang; sitemap.xml lists the indexed ones. The pages
// written in Markdown come from content/ (content.ts); the few written as Svelte routes
// are listed here, and Layout refuses to render a page that is in neither.
import { locales, baseLocale, localizeHref, type Locale } from '#lib/paraglide/runtime.js';
import { contentFiles, contentPaths } from './content.ts';

export interface SitePage {
	/** The address in English, with the trailing slash. */
	path: string;
	/**
	 * Languages the page is written in. "messages": made only of interface strings, so
	 * it exists in every language (a missing string falls back to English quietly).
	 */
	translated: 'messages' | readonly Locale[];
	/** Shown to search engines (on the published site). */
	index: boolean;
	/** Files (from site/) whose last commit dates the page; {locale} is each language. */
	sources: readonly string[];
}

const ROUTES: readonly SitePage[] = [
	{
		// The page for an address that does not exist (404.html), in every language at once.
		path: '/404/',
		translated: 'messages',
		index: false,
		sources: ['src/routes/404/+page.svelte']
	},
	{
		// The component gallery; its sample texts are in English only.
		path: '/_kit/',
		translated: [baseLocale],
		index: false,
		sources: ['src/routes/_kit/+page.svelte']
	}
];

const CONTENT: readonly SitePage[] = contentPaths().map((path) => {
	const files = contentFiles(path);
	return {
		path,
		translated: locales.filter((l) => files.some((f) => f.locale === l)),
		index: true,
		sources: [files[0]?.file.replace(/^content\/[^/]+\//, 'content/{locale}/') ?? '']
	};
});

export const PAGES: readonly SitePage[] = [...CONTENT, ...ROUTES];

export const ORIGIN = 'https://prostir.ishawyha.dev';

/** The pseudo language for finding strings written in code; never published. */
export const PSEUDO_LOCALE: string = 'xx';

/** Languages a page can be published in (all but the pseudo language). */
export const publishedLocales = (): Locale[] => locales.filter((l) => l !== PSEUDO_LOCALE);

export function findPage(path: string): SitePage {
	const found = PAGES.find((p) => p.path === path);
	if (!found) throw new Error(`${path} is neither in content/ nor in src/lib/site/pages.ts`);
	return found;
}

/** The languages the page exists in, in the order of the language list. */
export function pageLocales(p: SitePage): Locale[] {
	const t = p.translated;
	return t === 'messages' ? [...locales] : locales.filter((l) => t.includes(l));
}

/** The full address of a path in a language. */
export function addressIn(path: string, locale: Locale): string {
	return new URL(localizeHref(path, { locale }), ORIGIN).href;
}
