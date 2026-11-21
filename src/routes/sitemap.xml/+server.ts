// sitemap.xml: every indexed page in every language it is really written in, each with
// its other languages (xhtml:link) and the date of the last commit of its files.
// Pages shown in English as a fallback, and pages with noindex, are not in it.
import { execFileSync } from 'node:child_process';
import { baseLocale, type Locale } from '#lib/paraglide/runtime.js';
import { PAGES, addressIn, pageLocales, publishedLocales } from '#lib/site/pages.ts';

export const prerender = true;

/** The day of the last commit that changed the file, or nothing outside git. */
function lastCommit(file: string): string | undefined {
	try {
		return execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { encoding: 'utf8' }).trim() || undefined;
	} catch {
		return undefined;
	}
}

function lastmod(sources: readonly string[], locale: Locale): string | undefined {
	const days = sources.map((s) => lastCommit(s.replace('{locale}', locale))).filter((d) => d !== undefined);
	return days.sort().at(-1);
}

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function GET() {
	const urls: string[] = [];
	for (const p of PAGES.filter((p) => p.index)) {
		const langs = pageLocales(p).filter((l) => publishedLocales().includes(l));
		const links = [
			...langs.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${xml(addressIn(p.path, l))}"/>`),
			`    <xhtml:link rel="alternate" hreflang="x-default" href="${xml(addressIn(p.path, baseLocale))}"/>`
		];
		for (const l of langs) {
			const day = lastmod(p.sources, l);
			urls.push(
				['  <url>', `    <loc>${xml(addressIn(p.path, l))}</loc>`, ...(day ? [`    <lastmod>${day}</lastmod>`] : []), ...links, '  </url>'].join('\n')
			);
		}
	}
	const body = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
		...urls,
		'</urlset>',
		''
	].join('\n');
	return new Response(body, { headers: { 'content-type': 'application/xml' } });
}
