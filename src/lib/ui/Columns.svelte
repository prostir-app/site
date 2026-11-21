<!-- Two equal columns (a picture beside text, two panels); one column on narrower screens. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="columns">{@render children()}</div>

<style>
	.columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--space-6);
		align-items: start;
	}
	@media (max-width: 59.9375rem) {
		.columns {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
