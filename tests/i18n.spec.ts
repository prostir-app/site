// Languages on the built pages: lang and dir, canonical, mutual hreflang, the English
// fallback with its notice, the language list, and sitemap.xml. Reads build/ directly.
import { test, expect } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { PAGES, BUILD } from './pages.ts';

const ORIGIN = 'https://prostir.ishawyha.dev';
const html = (path: string) => readFileSync(`${BUILD}${path.slice(1)}index.html`, 'utf8');
const exists = (path: string) => existsSync(`${BUILD}${path.slice(1)}index.html`);
const localeOf = (path: string) => /^\/([a-z]{2,3}(?:-[A-Za-z]+)?)\//.exec(path)?.[1] ?? 'en';
const all = (s: string, re: RegExp) => [...s.matchAll(re)];
const alternates = (page: string) =>
	new Map(all(page, /<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g).map((m) => [m[1] ?? '', m[2] ?? '']));
const canonical = (page: string) => /<link rel="canonical" href="([^"]+)"/.exec(page)?.[1];
const local = (url: string) => url.replace(ORIGIN, '');
const LOCALES = [...new Set(PAGES.map(localeOf))];

test('there are pages in more than one language', () => {
	expect(LOCALES).toContain('en');
	expect(LOCALES.length).toBeGreaterThan(1);
});

for (const path of PAGES) {
	test(`languages: ${path}`, () => {
		const page = html(path);
		const locale = localeOf(path);
		expect(page).toContain(`<html lang="${locale}" dir="ltr">`);

		// The language links lead to this page in every other language.
		const list = all(page, /<a[^>]* href="([^"]+)" hreflang="([^"]+)" lang="[^"]+"/g);
		const langs = new Set(list.map((m) => m[2]));
		for (const l of LOCALES.filter((l) => l !== locale)) expect(langs.has(l), `${l} from ${path}`).toBe(true);
		for (const [, href] of list) expect(exists(href ?? ''), `${href} from ${path}`).toBe(true);

		const fallback = page.includes(' data-content');
		const alt = alternates(page);
		if (fallback) {
			// Shown in English: a notice, the English text marked, the English address as
			// canonical, and no hreflang.
			expect(page).toMatch(/<div lang="en" data-content/);
			expect(page).toContain('callout untranslated');
			expect(local(canonical(page) ?? '')).toBe(path.replace(`/${locale}/`, '/'));
			expect(alt.size).toBe(0);
			return;
		}
		expect(canonical(page)).toBe(`${ORIGIN}${path}`);
		if (alt.size === 0) return; // a page that is never indexed
		// Each hreflang page exists, links back, and x-default is the English one.
		expect(alt.get('x-default')).toBe(alt.get('en'));
		expect(alt.has('xx')).toBe(false);
		if (locale !== 'xx') expect(alt.get(locale)).toBe(`${ORIGIN}${path}`);
		for (const [lang, url] of alt) {
			if (lang === 'x-default') continue;
			const other = local(url ?? '');
			expect(exists(other), `${other} from ${path}`).toBe(true);
			expect(alternates(html(other))).toEqual(alt);
		}
	});
}

test('sitemap.xml lists the translated indexed pages with their languages', () => {
	const xml = readFileSync(`${BUILD}sitemap.xml`, 'utf8');
	const locs = all(xml, /<loc>([^<]+)<\/loc>/g).map((m) => local(m[1] ?? ''));
	expect(locs.length).toBeGreaterThan(0);
	for (const loc of locs) {
		expect(exists(loc), loc).toBe(true);
		const page = html(loc);
		expect(canonical(page)).toBe(`${ORIGIN}${loc}`);
		expect(page).not.toContain(' data-content');
		expect(loc.startsWith('/xx/')).toBe(false);
	}
	// Every page that has hreflang is in the sitemap, and nothing else.
	const withAlternates = PAGES.filter((p) => !p.startsWith('/xx/') && alternates(html(p)).size > 0);
	expect([...locs].sort()).toEqual([...withAlternates].sort());
});
