// The pages written in Markdown: content/<code>/<path>.md is the page /<path>/ in that
// language (index.md is the home page). A page missing in a language is shown from the
// English file, with the fallback notice (Layout).
import type { Component } from 'svelte';
import { baseLocale } from '#lib/paraglide/runtime.js';
import type { TocItem } from '#lib/ui/Toc.svelte';
import type { SectionKey } from './nav.ts';

/** The front matter of a page. Texts may hold %desktops%, %os%, %headsets%, %family% (data.ts). */
export interface PageMeta {
	/** home: the landing; page: text with "On this page"; docs: with the docs tree; wide: a big table. */
	kind: 'home' | 'page' | 'docs' | 'wide';
	/** The h1. */
	title: string;
	/** The window title and the search result title, when it differs from the h1. */
	seo_title?: string;
	/** 70 to 160 characters. */
	description: string;
	lead?: string;
	section?: SectionKey;
	/** A shorter name for breadcrumbs, previous and next. */
	nav_title?: string;
	/** The monitor caption above the title: [name, size]. */
	cap?: [string, string];
	/** Help pages: each h3 answer gets a "#" link. */
	answers?: boolean;
	/** Added by scripts/markdown.js. */
	toc: TocItem[];
	/** Everything else a template reads (the home page's blocks). */
	[key: string]: unknown;
}

interface Module {
	default: Component;
	metadata: PageMeta;
}

const modules = import.meta.glob<Module>('/content/*/**/*.md');

/** content/uk/guides/usb-cable.md -> ["uk", "/guides/usb-cable/"] */
function parse(file: string): [string, string] {
	const m = /^\/content\/([^/]+)\/(.+)\.md$/.exec(file);
	if (!m) throw new Error(`not a content file: ${file}`);
	const rest = m[2] === 'index' ? '' : `${m[2]?.replace(/\/index$/, '')}/`;
	return [m[1] ?? '', `/${rest}`];
}

const FILES = Object.keys(modules).map((file) => {
	const [locale, path] = parse(file);
	return { file, locale, path };
});

/** Every page path that has an English file. */
export const contentPaths = (): string[] => [...new Set(FILES.filter((f) => f.locale === baseLocale).map((f) => f.path))];

/** The languages a page is written in, and the file of each. */
export function contentFiles(path: string): { locale: string; file: string }[] {
	return FILES.filter((f) => f.path === path).map(({ locale, file }) => ({ locale, file: file.slice(1) }));
}

/** The page in this language, or in English when it is not translated. */
export async function contentPage(path: string, locale: string) {
	const own = FILES.find((f) => f.path === path && f.locale === locale);
	const en = FILES.find((f) => f.path === path && f.locale === baseLocale);
	const hit = own ?? en;
	if (!hit) return null;
	const load = modules[hit.file];
	if (!load) return null;
	const mod = await load();
	return { component: mod.default, meta: mod.metadata, locale: hit.locale };
}

/** The front matter of a page in a language (for titles of other pages: breadcrumbs, previous, next). */
export async function contentMeta(path: string, locale: string): Promise<PageMeta | null> {
	return (await contentPage(path, locale))?.meta ?? null;
}
