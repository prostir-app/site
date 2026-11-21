<!--
	A button, or a link that looks like one (with href). main: the one main action of a
	screen, filled with the accent. ghost: the second choice next to it, outlined.
	quiet: everything else, on the control colour.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon, { type IconName } from './Icon.svelte';

	interface Props {
		variant?: 'main' | 'ghost' | 'quiet';
		/** Makes it a link. */
		href?: string;
		icon?: IconName;
		type?: 'button' | 'submit';
		/** Stretches on a phone, for the one action of a screen. */
		wide?: boolean;
		children: Snippet;
	}

	let { variant = 'main', href, icon, type = 'button', wide = false, children }: Props = $props();
</script>

{#if href}
	<a class="button {variant}" class:wide {href}>
		{#if icon}<Icon name={icon} />{/if}<span>{@render children()}</span>
	</a>
{:else}
	<button class="button {variant}" class:wide {type}>
		{#if icon}<Icon name={icon} />{/if}<span>{@render children()}</span>
	</button>
{/if}

<style>
	.button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-2);
		min-height: 2.75rem;
		padding: 0 1.125rem;
		border: var(--stroke) solid transparent;
		border-radius: var(--radius);
		font: inherit;
		font-weight: var(--weight-strong);
		line-height: 1.25;
		text-align: center;
		text-decoration: none;
		cursor: pointer;
		transition: background-color var(--motion-hover);
	}
	.main {
		background: var(--color-accent);
		color: var(--color-accent-text);
	}
	.main:hover {
		background: var(--color-accent-hover);
	}
	.ghost {
		background: transparent;
		border-color: var(--color-control-border);
		color: var(--color-text);
	}
	.ghost:hover {
		background: var(--color-control);
	}
	.quiet {
		background: var(--color-control);
		color: var(--color-text);
	}
	.quiet:hover {
		background: var(--color-control-hover);
	}
	@media (max-width: 47.4375rem) {
		.wide {
			flex: 1 1 auto;
		}
	}
</style>
