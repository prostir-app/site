<!--
	The frame of every page: head tags, skip link, header, main, footer, and the one
	script (enhance.js), which pages do not need in order to work.

	Languages: the page's own entry in src/lib/site/pages.ts says which languages it
	exists in. In any other language the page shows its English text (marked lang="en")
	with the interface of that language and a notice on top; its canonical address is
	the English one and no hreflang points to it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { baseLocale, deLocalizeUrl, getLocale } from '#lib/paraglide/runtime.js';
	import { addressIn, findPage, pageLocales, publishedLocales, PSEUDO_LOCALE } from '#lib/site/pages.ts';
	import enhanceUrl from './enhance.js?url';
	import fontUrl from './fonts/noto-sans-latin-400-normal.woff2?url';
	import SkipLink from './SkipLink.svelte';
	import Header from './Header.svelte';
	import Footer from './Footer.svelte';
	import Callout from './Callout.svelte';
	import './global.css';

	interface Props {
		/** The page name; the window title becomes "name · Prostir". */
		title: string;
		/** 70 to 160 characters, for search results and link previews. */
		description: string;
		children: Snippet;
	}

	let { title, description, children }: Props = $props();

	const TRANSLATE = 'https://github.com/OlexiyOdarchuk/prostir/tree/main/site/messages';

	const locale = getLocale();
	const path = $derived(deLocalizeUrl(page.url).pathname);
	const entry = $derived(findPage(path));
	const available = $derived(pageLocales(entry));
	const fallback = $derived(!available.includes(locale));
	const indexed = $derived(__SITE_PUBLISH__ && entry.index && !fallback && locale !== PSEUDO_LOCALE);
	const alternates = $derived(fallback || !entry.index ? [] : available.filter((l) => publishedLocales().includes(l)));
	const canonical = $derived(addressIn(path, fallback ? baseLocale : locale));
	const fullTitle = $derived(title === 'Prostir' ? title : `${title} · Prostir`);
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
	<link rel="preload" href={fontUrl} as="font" type="font/woff2" crossorigin="anonymous">
	<script src={enhanceUrl} defer></script>
</svelte:head>

<SkipLink />
<Header {path} {available} />
<main id="main" tabindex="-1">
	{#if fallback}
		<Callout kind="untranslated">
			<p>{m.untranslated_text()} <a href={TRANSLATE}>{m.untranslated_help()}</a></p>
		</Callout>
		<div lang={baseLocale} data-content>
			{@render children()}
		</div>
	{:else}
		{@render children()}
	{/if}
</main>
<Footer />

<style>
	main {
		display: block;
		max-width: var(--width-page);
		margin-inline: auto;
		padding-inline: var(--width-gutter);
		padding-block-end: var(--space-2xl);
	}
	main:focus {
		outline: none;
	}
</style>
