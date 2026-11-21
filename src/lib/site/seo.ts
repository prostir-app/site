// Structured data (JSON-LD) of the pages, made from the data files, never written by hand
// (plans/site.md section 7): the home page describes the app (SoftwareApplication) and
// the site (WebSite); inner pages give their place (BreadcrumbList); guides are a
// TechArticle with the day they last changed.
import { getLocale } from '#lib/paraglide/runtime.js';
import release from '../../../data/release.json';
import dates from '../../../data/dates.json';
import support from '../../../data/support.json';
import { REPO } from './nav.ts';
import { ORIGIN, addressIn } from './pages.ts';
import { contentFiles } from './content.ts';

export type Thing = Record<string, unknown>;

/** The app, as search engines and language models read it. */
export function softwareApplication(description: string, screenshot: string): Thing {
	const works = support.systems.filter((s) => s.state === 'works');
	return {
		'@context': 'https://schema.org',
		'@type': 'SoftwareApplication',
		name: 'Prostir',
		description,
		applicationCategory: 'UtilitiesApplication',
		operatingSystem: [...new Set(works.map((s) => s.os))].join(', '),
		softwareVersion: release.version,
		datePublished: release.date,
		offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
		license: 'https://www.gnu.org/licenses/gpl-3.0.html',
		downloadUrl: addressIn('/install/', getLocale()),
		codeRepository: REPO,
		screenshot: new URL(screenshot, ORIGIN).href,
		inLanguage: getLocale(),
		url: addressIn('/', getLocale())
	};
}

export function webSite(description: string): Thing {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: 'Prostir',
		description,
		url: addressIn('/', getLocale()),
		inLanguage: getLocale()
	};
}

/** The way from the home page to this one; each step a name and an English path. */
export function breadcrumbs(steps: readonly { name: string; path: string }[]): Thing {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: steps.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, item: addressIn(s.path, getLocale()) }))
	};
}

/** A guide, with the day its file in this language last changed. */
export function techArticle(path: string, title: string, description: string): Thing {
	const file = contentFiles(path).find((f) => f.locale === getLocale())?.file;
	const day = file ? (dates as Record<string, string>)[file] : undefined;
	return {
		'@context': 'https://schema.org',
		'@type': 'TechArticle',
		headline: title,
		description,
		inLanguage: getLocale(),
		url: addressIn(path, getLocale()),
		...(day ? { dateModified: day } : {}),
		about: { '@type': 'SoftwareApplication', name: 'Prostir' }
	};
}
