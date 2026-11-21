<!--
	"On this page". side: the sticky column next to the text; the link of the section being
	read is marked as you scroll (enhance.js). fold: the same list folded under the page
	title, for screens without that column; it closes after a jump.
-->
<script lang="ts" module>
	export interface TocItem {
		id: string;
		text: string;
		/** 2 for a section, 3 for a part of it. */
		depth: number;
	}
</script>

<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';

	let { items, variant = 'side' }: { items: readonly TocItem[]; variant?: 'side' | 'fold' } = $props();
</script>

{#snippet list()}
	<ul>
		{#each items as item (item.id)}
			<li class:sub={item.depth > 2}><a href="#{item.id}">{item.text}</a></li>
		{/each}
	</ul>
{/snippet}

{#if items.length}
	{#if variant === 'side'}
		<nav class="toc side" aria-label={m.on_this_page()} data-toc data-pagefind-ignore>
			<p class="title">{m.on_this_page()}</p>
			{@render list()}
		</nav>
	{:else}
		<details class="toc fold" data-pagefind-ignore>
			<summary>{m.on_this_page()}</summary>
			<div class="list">{@render list()}</div>
		</details>
	{/if}
{/if}

<style>
	.side {
		position: sticky;
		top: 5.25rem;
		align-self: start;
		font-size: var(--text-small);
	}
	.title {
		margin: 0 0 var(--space-2);
		color: var(--color-text-muted);
		font-size: var(--text-small);
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		border-inline-start: 2px solid var(--color-border);
	}
	a {
		display: flex;
		align-items: center;
		min-height: 2.25rem;
		padding: var(--space-1) var(--space-4);
		margin-inline-start: -2px;
		border-inline-start: 2px solid transparent;
		color: var(--color-text);
		line-height: 1.3;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	a:hover {
		background: var(--color-control);
	}
	.sub a {
		padding-inline-start: var(--space-6);
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
	.side a:global([aria-current='true']) {
		border-inline-start-color: var(--color-accent);
		color: var(--color-accent-ink);
		font-weight: var(--weight-strong);
	}
	.fold {
		margin-top: var(--space-5);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
	}
	summary {
		display: flex;
		align-items: center;
		min-height: 3rem;
		padding: 0 var(--space-4);
		font-weight: var(--weight-strong);
		cursor: pointer;
	}
	.fold .list {
		padding: 0 var(--space-4) var(--space-4);
	}
</style>
