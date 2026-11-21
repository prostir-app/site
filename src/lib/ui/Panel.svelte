<!-- A small boxed part of a page with an icon heading (Privacy, What is next on the home page). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon, { type IconName } from './Icon.svelte';

	interface Props {
		id: string;
		title: string;
		icon: IconName;
		children: Snippet;
	}

	let { id, title, icon, children }: Props = $props();
</script>

<section class="panel" {id} aria-labelledby="{id}-title">
	<h2 id="{id}-title"><Icon name={icon} />{title}</h2>
	{@render children()}
</section>

<style>
	.panel {
		padding: var(--space-6);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-surface);
		scroll-margin-top: 5rem;
	}
	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		font-size: var(--text-title);
	}
	.panel :global(p) {
		max-width: var(--width-measure);
	}
	@media (max-width: 47.4375rem) {
		.panel {
			padding: var(--space-5);
		}
	}
</style>
