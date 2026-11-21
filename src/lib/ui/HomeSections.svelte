<!-- The parts of the home page under the hero, a section rhythm apart (the 8th spacing step). -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="home">{@render children()}</div>

<style>
	.home {
		display: grid;
		gap: var(--space-8);
		max-width: var(--width-page);
		margin: 0 auto;
		padding: var(--space-9) var(--space-4) var(--space-8);
	}
	/* Below the first screen: laid out and drawn only when scrolled near, so the first
	   screen is ready sooner. The remembered size keeps the scroll bar steady. */
	.home > :global(*) {
		content-visibility: auto;
		contain-intrinsic-block-size: auto 40rem;
	}
</style>
