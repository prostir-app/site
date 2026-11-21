<!--
	An action link: one that moves you on (an arrow that nudges forward on hover) or leaves
	the site (an external mark, with "opens on another site" for screen readers). The
	icon is there only because it adds that meaning.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import Icon, { type IconName } from './Icon.svelte';

	interface Props {
		href: string;
		/** Leaves the site: shows the external mark instead of the arrow. */
		external?: boolean;
		/** An icon before the words, when it says what the target is. */
		icon?: IconName;
		children: Snippet;
	}

	let { href, external = false, icon, children }: Props = $props();
</script>

<a class="action" class:external {href}>
	{#if icon}<Icon name={icon} size="s" />{/if}
	<span>{@render children()}</span>
	{#if external}
		<span class="mark"><Icon name="external" size="s" /></span><span class="visually-hidden"> ({m.link_external()})</span>
	{:else}
		<span class="go"><Icon name="go" size="s" /></span>
	{/if}
</a>

<style>
	.action {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: 2.75rem;
		font-weight: var(--weight-strong);
	}
	.go,
	.mark {
		display: inline-flex;
		transition: transform var(--motion-state) ease-out;
	}
	.mark {
		opacity: 0.85;
	}
	.action:hover .go,
	.action:focus-visible .go {
		transform: translateX(3px);
	}
	:global([dir='rtl']) .go {
		transform: scaleX(-1);
	}
</style>
