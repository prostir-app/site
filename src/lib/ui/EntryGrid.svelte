<!-- Entry cards (EntryCard) on a 12-column grid; one column on narrower screens. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="entries">{@render children()}</div>

<style>
	.entries {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: var(--space-6);
		align-items: start;
	}
	@media (max-width: 59.9375rem) {
		.entries {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-5);
		}
	}
</style>
