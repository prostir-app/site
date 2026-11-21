<!-- Buttons side by side, wrapping onto the next line on a narrow screen. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="row">{@render children()}</div>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-s);
		margin-block: var(--space-l);
	}
</style>
