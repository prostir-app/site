<!--
	The pages of the docs, as a tree on the left (src/lib/site/nav.ts). The current page is
	marked; pages that are not written yet are named with "not yet", not linked. On a
	narrow screen the tree folds behind a button above the text (with the script; without
	it the tree simply stays open).
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { TREE } from '#lib/site/nav.ts';
	import { href } from '#lib/site/href.ts';
	import Icon from './Icon.svelte';

	/** The English path of the page being read. */
	let { current }: { current: string } = $props();
</script>

<nav class="side" aria-label={m.section_pages()} data-side data-pagefind-ignore>
	<button type="button" class="toggle" aria-expanded="false" aria-controls="side-list" data-needs-js>
		<Icon name="map" size="s" /><span>{m.section_pages()}</span>
	</button>
	<div class="list" id="side-list">
		{#each TREE as group (group.section)}
			<p class="group">{group.label()}</p>
			<ul>
				{#each group.items as item, i (i)}
					<li>
						{#if item.path}
							<a href={href(item.path)} aria-current={item.path === current ? 'page' : undefined}>{item.label()}</a>
						{:else}
							<span class="soon">{item.label()}</span> <span class="tag">{m.not_yet()}</span>
						{/if}
					</li>
				{/each}
			</ul>
		{/each}
	</div>
</nav>

<style>
	.side {
		position: sticky;
		top: 5.25rem;
		align-self: start;
		max-height: calc(100vh - 6.25rem);
		overflow: auto;
		font-size: var(--text-small);
	}
	.toggle {
		display: none;
	}
	.group {
		margin: 0 0 var(--space-2);
		font-size: var(--text-small);
		font-weight: var(--weight-heading);
		color: var(--color-text-muted);
	}
	ul {
		margin: 0 0 var(--space-6);
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--space-2);
	}
	a {
		display: flex;
		align-items: center;
		width: 100%;
		min-height: 2.375rem;
		padding: 0 var(--space-3);
		border-radius: var(--radius-small);
		color: var(--color-text);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	a:hover {
		background: var(--color-control);
	}
	a[aria-current='page'] {
		background: var(--color-control);
		color: var(--color-accent-ink);
		font-weight: var(--weight-strong);
	}
	.soon {
		padding: var(--space-2) var(--space-3);
		color: var(--color-text-muted);
	}
	.tag {
		font-size: var(--text-xs);
		color: var(--color-text-muted);
	}
	@media (max-width: 59.9375rem) {
		.side {
			position: static;
			max-height: none;
			border: var(--stroke) solid var(--color-border);
			border-radius: var(--radius);
			background: var(--color-surface);
		}
		.list {
			padding: var(--space-4);
		}
		:global(html.js) .toggle {
			display: flex;
			align-items: center;
			gap: var(--space-2);
			width: 100%;
			min-height: 3rem;
			padding: 0 var(--space-4);
			border: 0;
			background: transparent;
			color: var(--color-text);
			font: inherit;
			font-weight: var(--weight-strong);
			cursor: pointer;
		}
		:global(html.js) .side:not(:global(.is-open)) .list {
			display: none;
		}
		:global(html.js) .list {
			padding-top: 0;
		}
	}
</style>
