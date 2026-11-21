<!--
	The page for an address that does not exist: GitHub Pages serves it as 404.html for any
	of them, whatever the language of the address, so it says the same in every language,
	each with links to that language's main pages. scripts/postbuild.js moves it to
	/404.html.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref, type Locale } from '#lib/paraglide/runtime.js';
	import { publishedLocales } from '#lib/site/pages.ts';
	import { SECTIONS } from '#lib/site/nav.ts';
	import Layout from '#lib/ui/Layout.svelte';
	import Article from '#lib/ui/Article.svelte';
	import LinkList from '#lib/ui/LinkList.svelte';
	import Section from '#lib/ui/Section.svelte';

	const links = (locale: Locale) => [
		{ label: m.home({}, { locale }), href: localizeHref('/', { locale }) },
		...SECTIONS.map((s) => ({ label: s.label({}, { locale }), href: localizeHref(s.path, { locale }) }))
	];
	// the page's language first (English at /404.html), then every other one
	const own = getLocale();
	const others = publishedLocales().filter((l) => l !== own);
</script>

<Layout title={m.notfound_title()} description={m.notfound_text()}>
	<Article variant="wide" title={m.notfound_title()} lead={m.notfound_text()} path="/404/">
		<LinkList items={links(own)} />
		{#each others as locale (locale)}
			<Section id="notfound-{locale}" title={m.notfound_title({}, { locale })} intro={m.notfound_text({}, { locale })} lang={locale}>
				<LinkList items={links(locale)} />
			</Section>
		{/each}
	</Article>
</Layout>
