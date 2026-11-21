<!-- What the marks of a comparison mean, in words. -->
<script lang="ts">
	import Mark, { MARK_WORDS, type MarkValue } from './Mark.svelte';

	interface Props {
		label?: string;
		words?: Record<MarkValue, string>;
	}

	let { label = 'Legend', words = MARK_WORDS }: Props = $props();
	const values: MarkValue[] = ['yes', 'partial', 'no', 'unknown'];
</script>

<ul class="legend" aria-label={label}>
	{#each values as value (value)}
		<li><Mark {value} {words} /></li>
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
