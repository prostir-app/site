<!-- Where the page sits: Home / section / page. The last item is the page itself. -->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { href } from '#lib/site/href.ts';

	interface Props {
		/** After Home: [label, English path or nothing]; the last one is the page. */
		trail: readonly (readonly [string, string?])[];
	}

	let { trail }: Props = $props();
	const items = $derived([[m.home(), '/'] as const, ...trail]);
</script>

<nav class="crumbs" aria-label={m.breadcrumbs()} data-pagefind-ignore>
	<ol>
		{#each items as [label, path], i (i)}
			<li>
				{#if i === items.length - 1}<span aria-current="page">{label}</span>
				{:else if path}<a href={href(path)}>{label}</a>
				{:else}<span>{label}</span>{/if}
			</li>
		{/each}
	</ol>
</nav>

<style>
	ol {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
	li {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
	}
	li + li::before {
		content: '/';
		color: var(--color-control-border);
	}
	a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
	[aria-current] {
		color: var(--color-text);
	}
</style>
