<!--
	A band in the second background colour: text on one side, one way on (a big Card) on
	the other. For the comparison teaser of the home page, near the end on purpose.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		id: string;
		title: string;
		children: Snippet;
		aside: Snippet;
	}

	let { id, title, children, aside }: Props = $props();
</script>

<section class="band" {id} aria-labelledby="{id}-title">
	<div class="text">
		<h2 id="{id}-title">{title}</h2>
		{@render children()}
	</div>
	<div>{@render aside()}</div>
</section>

<style>
	.band {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
		gap: var(--space-7);
		align-items: center;
		padding: var(--space-6);
		border-radius: var(--radius-large);
		background: var(--color-sidebar);
		scroll-margin-top: 5rem;
	}
	h2 {
		margin-bottom: var(--space-4);
	}
	.text :global(ul) {
		display: grid;
		gap: var(--space-3);
		max-width: var(--width-measure);
		margin: 0 0 var(--space-4);
		padding-inline-start: 1.2em;
	}
	.text :global(p) {
		color: var(--color-text-muted);
		max-width: var(--width-measure);
	}
	@media (max-width: 59.9375rem) {
		.band {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-5);
		}
	}
	@media (max-width: 47.4375rem) {
		.band {
			padding: var(--space-5);
		}
	}
</style>
