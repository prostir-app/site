<!-- Gallery only: an area drawn in one fixed palette and theme, whatever the page uses. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		scheme: 'ink-light' | 'ink-dark' | 'graphite-light' | 'graphite-dark';
		label: string;
		children: Snippet;
	}

	let { scheme, label, children }: Props = $props();
	const id = $props.id();
</script>

<section class="scheme" data-scheme={scheme} aria-labelledby={id}>
	<h2 {id}>{label}</h2>
	{@render children()}
</section>

<style>
	.scheme {
		margin-block: var(--space-xl);
		padding: var(--space-l) var(--width-gutter);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-background);
		color: var(--color-text);
	}
	h2 {
		margin-block-start: 0;
	}
</style>
