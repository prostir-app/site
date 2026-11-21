<!--
	The frame of every page: head tags, skip link, header, main, footer, and the one
	script (enhance.js), which pages do not need in order to work.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import enhanceUrl from './enhance.js?url';
	import fontUrl from './fonts/noto-sans-latin-400-normal.woff2?url';
	import SkipLink from './SkipLink.svelte';
	import Header from './Header.svelte';
	import Footer from './Footer.svelte';
	import './global.css';

	interface Props {
		/** The page name; the window title becomes "name · Prostir". */
		title: string;
		/** 70 to 160 characters, for search results and link previews. */
		description: string;
		/** Keep this page out of search engines even on the published site. */
		noindex?: boolean;
		children: Snippet;
	}

	let { title, description, noindex = false, children }: Props = $props();

	const fullTitle = $derived(title === 'Prostir' ? title : `${title} · Prostir`);
	const canonical = $derived(new URL(page.url.pathname, 'https://prostir.ishawyha.dev').href);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description}>
	{#if noindex || !__SITE_PUBLISH__}
		<meta name="robots" content="noindex">
	{/if}
	<link rel="canonical" href={canonical}>
	<link rel="preload" href={fontUrl} as="font" type="font/woff2" crossorigin="anonymous">
	<script src={enhanceUrl} defer></script>
</svelte:head>

<SkipLink />
<Header />
<main id="main" tabindex="-1">
	{@render children()}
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
