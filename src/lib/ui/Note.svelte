<!-- A quiet line of explanation under something: smaller, muted. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<p class="note">{@render children()}</p>

<style>
	.note {
		margin: var(--space-2) 0 0;
		font-size: var(--text-xs);
		line-height: var(--line-tight);
		color: var(--color-text-muted);
		max-width: var(--width-measure);
	}
	:global(.photo) .note {
		padding: 0 var(--space-3);
	}
</style>
