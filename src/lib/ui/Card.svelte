<!--
	A box with a title and a few lines. With href the whole card is one link (the title
	is the link text, so a screen reader reads it once).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		href?: string;
		level?: 2 | 3 | 4;
		children?: Snippet;
	}

	let { title, href, level = 3, children }: Props = $props();
</script>

<div class="card" class:linked={href}>
	<svelte:element this={`h${level}`} class="title">
		{#if href}<a {href}>{title}</a>{:else}{title}{/if}
	</svelte:element>
	{#if children}<div class="body">{@render children()}</div>{/if}
</div>

<style>
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
		padding: var(--space-m);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-surface);
		transition: border-color var(--motion-hover);
	}
	.title {
		margin: 0;
		font-size: var(--text-h3);
	}
	.title a {
		color: var(--color-text);
		text-decoration: none;
	}
	/* The link covers the card, so the whole box can be clicked. */
	.title a::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
	}
	.title a:focus-visible {
		outline: none;
	}
	.title a:focus-visible::after {
		outline: var(--focus-width) solid var(--color-focus);
		outline-offset: 2px;
	}
	.linked:hover {
		border-color: var(--color-control-border);
	}
	.linked:hover .title a {
		text-decoration: underline;
	}
	.body {
		color: var(--color-text-muted);
	}
	.body > :global(:last-child) {
		margin-block-end: 0;
	}
</style>
