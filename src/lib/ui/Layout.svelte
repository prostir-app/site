<!--
	The frame of every page: head tags, skip link, header, main, footer, the phone's bottom
	bar, the site map and search dialogs, and the scripts (enhance.js everywhere; scene.js
	on a page with the hero scene). Every page works without them.

	Languages: the page's entry in src/lib/site/pages.ts says which languages it exists in.
	In any other the page shows its English text (marked lang="en") under a notice, with
	the interface of that language; its canonical address is the English one, no hreflang
	points to it, and search does not index it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { baseLocale, deLocalizeUrl, getLocale } from '#lib/paraglide/runtime.js';
	import { addressIn, findPage, pageLocales, publishedLocales, PSEUDO_LOCALE } from '#lib/site/pages.ts';
	import { installSystems, compareProducts } from '#lib/site/data.ts';
	import type { SectionKey } from '#lib/site/nav.ts';
	import enhanceUrl from './enhance.js?url';
	import sceneUrl from './scene.js?url';
	import monoUrl from './fonts/noto-sans-mono-latin-400-normal.woff2?url';
	import SkipLink from './SkipLink.svelte';
	import Header from './Header.svelte';
	import Footer from './Footer.svelte';
	import BottomBar from './BottomBar.svelte';
	import PageMap from './PageMap.svelte';
	import SearchDialog from './SearchDialog.svelte';
	import Callout from './Callout.svelte';
	import './global.css';

	interface Props {
		/** The window title; "Prostir" is added unless the title has it. */
		title: string;
		/** 70 to 160 characters, for search results and link previews. */
		description: string;
		/** The section of the header this page belongs to. */
		current?: SectionKey | 'home';
		/** The page has the hero scene (loads scene.js). */
		scene?: boolean;
		children: Snippet;
	}

	let { title, description, current, scene = false, children }: Props = $props();

	const TRANSLATE = 'https://github.com/OlexiyOdarchuk/prostir/tree/main/site';

	const locale = getLocale();
	const path = $derived(deLocalizeUrl(page.url).pathname);
	const entry = $derived(findPage(path));
	const available = $derived(pageLocales(entry));
	const fallback = $derived(!available.includes(locale));
	const indexed = $derived(__SITE_PUBLISH__ && entry.index && !fallback && locale !== PSEUDO_LOCALE);
	const searchable = $derived(entry.index && !fallback && locale !== PSEUDO_LOCALE);
	const alternates = $derived(fallback || !entry.index ? [] : available.filter((l) => publishedLocales().includes(l)));
	const canonical = $derived(addressIn(path, fallback ? baseLocale : locale));
	const fullTitle = $derived(title.includes('Prostir') ? title : `${title}: Prostir`);
	// The fonts the first screen draws with, fetched at once, so the page is laid out once
	// instead of again when each font arrives: the alphabet of the language (meta_script
	// in its messages) and Latin, which every page has (names like Prostir and Wi-Fi).
	const text = import.meta.glob<string>('./fonts/commissioner-*-wght-normal.woff2', { eager: true, query: '?url', import: 'default' });
	const font = (script: string) => text[`./fonts/commissioner-${script}-wght-normal.woff2`];
	const fonts = [...new Set([font(m.meta_script()), font('latin')])].filter((f) => f !== undefined).concat(monoUrl);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description}>
	{#if !indexed}
		<meta name="robots" content="noindex">
	{/if}
	<link rel="canonical" href={canonical}>
	{#each alternates as l (l)}
		<link rel="alternate" hreflang={l} href={addressIn(path, l)}>
	{/each}
	{#if alternates.length}
		<link rel="alternate" hreflang="x-default" href={addressIn(path, baseLocale)}>
	{/if}
	{#each fonts as f (f)}
		<link rel="preload" href={f} as="font" type="font/woff2" crossorigin="anonymous">
	{/each}
	<script src={enhanceUrl} defer></script>
	{#if scene}<script src={sceneUrl} defer></script>{/if}
</svelte:head>

<SkipLink />
<Header {path} {available} {current} />
<main id="main" tabindex="-1" data-pagefind-body={searchable ? '' : undefined}>
	{#if fallback}
		<div class="notice">
			<Callout kind="untranslated">
				<p>{m.untranslated_text()} <a href={TRANSLATE}>{m.untranslated_help()}</a></p>
			</Callout>
		</div>
		<div lang={baseLocale} data-content>
			{@render children()}
		</div>
	{:else}
		{@render children()}
	{/if}
</main>
<Footer />
<BottomBar {current} />
<PageMap systems={installSystems()} compared={compareProducts().slice(1)} />
<SearchDialog />

<style>
	main {
		display: block;
	}
	main:focus {
		outline: none;
	}
	.notice {
		max-width: var(--width-docs);
		margin: 0 auto;
		padding: var(--space-4) var(--space-4) 0;
	}
</style>
