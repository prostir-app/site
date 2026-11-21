<!--
	A card. With href it is one link: the whole card is the target, the border and the
	arrow show it, and focus rings the whole card (the title is the link text, so a
	screen reader reads it once). Without href it only groups a title and a few lines.
	big: one wide row with the title only, for the single way on from a section.
	Inside CardList each card is a list item.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getContext } from 'svelte';
	import Icon, { type IconName } from './Icon.svelte';

	interface Props {
		title: string;
		href?: string;
		icon?: IconName;
		big?: boolean;
		level?: 2 | 3 | 4;
		children?: Snippet;
	}

	let { title, href, icon, big = false, level = 3, children }: Props = $props();
	const inList = getContext<boolean>('card-list') === true;
</script>

<svelte:element this={inList ? 'li' : 'div'} class="card" class:big class:linked={href}>
	{#if icon}<span class="icon-box"><Icon name={icon} /></span>{/if}
	<div class="text">
		{#if big}
			{#if href}<a class="link" {href}>{title}</a>{:else}<span>{title}</span>{/if}
		{:else}
			<svelte:element this={`h${level}`} class="title">
				{#if href}<a class="link" {href}>{title}</a>{:else}{title}{/if}
			</svelte:element>
		{/if}
		{#if children}<div class="body">{@render children()}</div>{/if}
	</div>
	{#if href}<span class="go"><Icon name="go" size={big ? 'm' : 's'} /></span>{/if}
</svelte:element>

<style>
	.card {
		position: relative;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: var(--space-4);
		align-items: start;
		padding: var(--space-5);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-surface);
		transition: border-color var(--motion-state);
	}
	.card:not(:has(.icon-box)) {
		grid-template-columns: minmax(0, 1fr) auto;
	}
	.linked:hover {
		border-color: var(--color-control-border);
	}
	.linked:focus-within {
		outline: var(--focus-width) solid var(--color-focus);
		outline-offset: 2px;
	}
	.icon-box {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--radius);
		background: var(--color-control);
		color: var(--color-accent-ink);
	}
	.title {
		margin: 0 0 var(--space-1);
		font-size: var(--text-h3);
	}
	.link {
		color: var(--color-text);
		text-decoration: none;
	}
	/* The link covers the card, so the whole box is the target. */
	.link::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
	}
	.link:focus-visible {
		outline: none;
	}
	.body {
		color: var(--color-text-muted);
		font-size: var(--text-small);
		line-height: var(--line-tight);
	}
	.body :global(p:last-child) {
		margin-bottom: 0;
	}
	.go {
		display: inline-flex;
		margin-top: 2px;
		color: var(--color-accent-ink);
		transition: transform var(--motion-state) ease-out;
	}
	.linked:hover .go,
	.linked:focus-within .go {
		transform: translateX(3px);
	}
	.big {
		align-items: center;
		padding: var(--space-5) var(--space-6);
		font-weight: var(--weight-strong);
		font-size: var(--text-h3);
		line-height: 1.35;
	}
	.big .icon-box {
		background: none;
		width: auto;
		height: auto;
	}
	.big .go {
		margin-top: 0;
	}
	@media (max-width: 47.4375rem) {
		.big {
			padding: var(--space-4) var(--space-5);
		}
	}
</style>
