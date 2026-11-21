<!--
	The frame of an inner page. page: the text and an "On this page" column. docs: the
	docs tree on the left as well, and previous and next at the end. wide: the full width
	for a big table, no column. On narrower screens the columns fold: "On this page" under
	the title, the tree behind a button above the text.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Breadcrumbs from './Breadcrumbs.svelte';
	import MonitorCap from './MonitorCap.svelte';
	import SideTree from './SideTree.svelte';
	import Toc, { type TocItem } from './Toc.svelte';
	import PrevNext from './PrevNext.svelte';

	type Link = { label: string; path: string };

	interface Props {
		variant?: 'page' | 'docs' | 'wide';
		title: string;
		lead?: string;
		/** After Home in the breadcrumbs; the page itself is added at the end. */
		trail?: readonly (readonly [string, string?])[];
		/** The monitor caption above the title, as on the home page: [name, size]. */
		cap?: readonly [string, string];
		toc?: readonly TocItem[];
		/** The English path of the page, for the docs tree. */
		path: string;
		prev?: Link;
		next?: Link;
		children: Snippet;
	}

	let { variant = 'page', title, lead, trail = [], cap, toc = [], path, prev, next, children }: Props = $props();
</script>

<div class="wrap {variant}">
	<Breadcrumbs trail={[...trail, [title]]} />
	<div class="grid">
		{#if variant === 'docs'}<SideTree current={path} />{/if}
		<article class="article">
			<header class="head">
				{#if cap}<MonitorCap name={cap[0]} size={cap[1]} muted />{/if}
				<h1>{title}</h1>
				{#if lead}<p class="lead">{lead}</p>{/if}
				{#if variant !== 'wide'}<div class="fold"><Toc items={toc} variant="fold" /></div>{/if}
			</header>
			{@render children()}
			{#if variant === 'docs'}<PrevNext {prev} {next} />{/if}
		</article>
		{#if variant !== 'wide'}<div class="side-toc"><Toc items={toc} /></div>{/if}
	</div>
</div>

<style>
	.wrap {
		max-width: var(--width-page);
		margin: 0 auto;
		padding: var(--space-5) var(--space-4) var(--space-8);
	}
	.wide {
		max-width: var(--width-wide);
	}
	.docs {
		max-width: var(--width-docs);
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 13.75rem;
		gap: var(--space-8);
		margin-top: var(--space-5);
	}
	.docs .grid {
		grid-template-columns: 15rem minmax(0, 1fr) 13.125rem;
		gap: var(--space-7);
	}
	.wide .grid {
		grid-template-columns: minmax(0, 1fr);
	}
	.article {
		min-width: 0;
		max-width: 47.5rem;
	}
	.wide .article {
		max-width: none;
	}
	.head {
		margin-bottom: var(--space-8);
	}
	.head h1 {
		margin-bottom: var(--space-4);
	}
	.lead {
		max-width: 62ch;
		font-size: var(--text-lead);
		color: var(--color-text-muted);
	}
	.fold {
		display: none;
	}
	.side-toc {
		display: contents;
	}
	@media (max-width: 68.6875rem) {
		.docs .grid {
			grid-template-columns: 13.75rem minmax(0, 1fr);
		}
		.docs .side-toc {
			display: none;
		}
		.docs .fold {
			display: block;
		}
	}
	@media (max-width: 59.9375rem) {
		.grid,
		.docs .grid {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-5);
		}
		.side-toc {
			display: none;
		}
		.fold {
			display: block;
		}
	}
</style>
