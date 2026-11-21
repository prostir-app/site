// Every page of the site, with the languages it really exists in. Layout reads it for
// the fallback notice, canonical and hreflang; sitemap.xml lists the indexed ones.
// Pages made of content files (content/<code>/...md) will be added from those files;
// the pages written as Svelte routes are listed here, and Layout refuses to render a
// page that is missing.
import { locales, baseLocale, localizeHref, type Locale } from '#lib/paraglide/runtime.js';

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

export const PAGES: readonly SitePage[] = [
	{
		path: '/',
		translated: 'messages',
		index: true,
		sources: ['src/routes/+page.svelte', 'messages/{locale}.json']
	},
	{
		// The component gallery; its sample texts are in English only.
		path: '/_kit/',
		translated: [baseLocale],
		index: false,
		sources: ['src/routes/_kit/+page.svelte']
	}
];

export const ORIGIN = 'https://prostir.ishawyha.dev';

/** The pseudo language for finding strings written in code; never published. */
export const PSEUDO_LOCALE: string = 'xx';

/** Languages a page can be published in (all but the pseudo language). */
export const publishedLocales = (): Locale[] => locales.filter((l) => l !== PSEUDO_LOCALE);

export function findPage(path: string): SitePage {
	const found = PAGES.find((p) => p.path === path);
	if (!found) throw new Error(`${path} is not in src/lib/site/pages.ts`);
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
