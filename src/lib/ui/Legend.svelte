<!-- What the marks of a comparison mean, in words. -->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import Mark, { type MarkValue } from './Mark.svelte';

	const values: MarkValue[] = ['yes', 'partial', 'no', 'unknown'];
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
		gap: var(--space-xs) var(--space-l);
		margin: var(--space-m) 0;
		padding: 0;
		list-style: none;
		font-size: var(--text-small);
	}
</style>
