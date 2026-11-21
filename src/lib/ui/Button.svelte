<!--
	A button, or a link that looks like one (with href). primary is the one main action
	of a page; secondary is everything else.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		variant?: 'primary' | 'secondary';
		/** Makes it a link. */
		href?: string;
		type?: 'button' | 'submit';
		children: Snippet;
	}

	let { variant = 'primary', href, type = 'button', children }: Props = $props();
</script>

{#if href}
	<a class="button {variant}" {href}>{@render children()}</a>
{:else}
	<button class="button {variant}" {type}>{@render children()}</button>
{/if}

<style>
	.button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-xs);
		min-height: 2.75rem;
		padding: var(--space-xs) var(--space-l);
		border: var(--stroke) solid transparent;
		border-radius: var(--radius);
		font: inherit;
		font-weight: 500;
		line-height: 1.25;
		text-align: center;
		text-decoration: none;
		cursor: pointer;
		transition: background-color var(--motion-hover);
	}
	.primary {
		background: var(--color-accent);
		color: var(--color-accent-text);
	}
	.primary:hover {
		background: var(--color-accent-hover);
	}
	.secondary {
		background: var(--color-surface);
		color: var(--color-text);
		border-color: var(--color-control-border);
	}
	.secondary:hover {
		background: var(--color-control-hover);
	}
</style>
