<!-- The template of a page written in Markdown: the home page, or an inner page in its frame. -->
<script lang="ts">
	import { SECTIONS } from '#lib/site/nav.ts';
	import { fillData } from '#lib/site/data.ts';
	import { softwareApplication, webSite, breadcrumbs, techArticle } from '#lib/site/seo.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Layout from '#lib/ui/Layout.svelte';
	import Article from '#lib/ui/Article.svelte';
	import Prose from '#lib/ui/Prose.svelte';
	import Home from './Home.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const meta = $derived(data.meta);
	const Content = $derived(data.component);
	const section = $derived(SECTIONS.find((s) => s.key === meta.section));
	const title = $derived(fillData(meta.title));
	// Docs pages sit under their section (Home / Guides / page); the other pages are a section themselves.
	const trail = $derived(meta.kind === 'docs' && section ? [[section.label()] as const] : []);
	const description = $derived(fillData(meta.description));
	// What search engines read about the page, from the same data as the page.
	const structured = $derived(
		meta.kind === 'home'
			? [softwareApplication(description, '/media/hyprland-1280.webp'), webSite(description)]
			: [
					breadcrumbs([
						{ name: m.home(), path: '/' },
						...(meta.kind === 'docs' && section ? [{ name: section.label(), path: section.path }] : []),
						{ name: title, path: data.path }
					]),
					...(meta.kind === 'docs' ? [techArticle(data.path, title, description)] : [])
				]
	);
</script>

{#if meta.kind === 'home'}
	<Layout title={fillData(meta.seo_title ?? meta.title)} {description} current="home" scene {structured}>
		<Home {meta} />
	</Layout>
{:else}
	<Layout title={fillData(meta.seo_title ?? meta.title)} {description} current={meta.section} {structured}>
		<Article
			variant={meta.kind}
			{title}
			lead={meta.lead ? fillData(meta.lead) : undefined}
			{trail}
			cap={meta.cap}
			toc={meta.toc}
			path={data.path}
			prev={data.prev}
			next={data.next}
		>
			<Prose answers={meta.answers}><Content /></Prose>
		</Article>
	</Layout>
{/if}
