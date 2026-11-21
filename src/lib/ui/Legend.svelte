<!-- What the marks of a comparison mean, in words. withFill adds the "to fill" placeholder. -->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import Mark, { type MarkValue } from './Mark.svelte';

	let { withFill = false }: { withFill?: boolean } = $props();
	const values: MarkValue[] = $derived(['yes', 'partial', 'no', 'unknown', ...(withFill ? (['fill'] as const) : [])]);
</script>

<ul class="legend" aria-label={m.legend_label()}>
	{#each values as value (value)}
		<li><Mark {value} /></li>
	{/each}
</ul>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-5);
		margin: var(--space-3) 0 var(--space-4);
		padding: 0;
		list-style: none;
		font-size: var(--text-small);
	}
</style>
