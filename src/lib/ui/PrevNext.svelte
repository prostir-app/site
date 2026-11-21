<!-- The previous and the next page of the docs, at the end of the text. -->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { href } from '#lib/site/href.ts';

	type Link = { label: string; path: string };
	let { prev, next }: { prev?: Link; next?: Link } = $props();
</script>

{#if prev || next}
	<nav class="pn" aria-label={m.prev_next()} data-pagefind-ignore>
		{#if prev}
			<a class="prev" href={href(prev.path)}><span>{m.previous()}</span><strong>{prev.label}</strong></a>
		{:else}
			<span></span>
		{/if}
		{#if next}
			<a class="next" href={href(next.path)}><span>{m.next()}</span><strong>{next.label}</strong></a>
		{/if}
	</nav>
{/if}

<style>
	.pn {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-4);
		margin-top: var(--space-8);
		padding-top: var(--space-6);
		border-top: var(--stroke) solid var(--color-border);
	}
	a {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		padding: var(--space-4) var(--space-5);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
		color: var(--color-text);
		text-decoration: none;
	}
	a:hover {
		border-color: var(--color-control-border);
	}
	span {
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
	strong {
		color: var(--color-accent-ink);
	}
	.next {
		grid-column: 2;
		text-align: end;
	}
	@media (max-width: 47.4375rem) {
		.pn {
			grid-template-columns: 1fr;
		}
		.next {
			grid-column: 1;
		}
	}
</style>
