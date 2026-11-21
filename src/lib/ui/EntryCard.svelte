<!--
	A way into one part of the site, on the home page: its monitor caption, an icon and a
	heading, a line, and what leads in (system links, questions, cards, a button). Sizes
	follow importance: install is the main way in, so it is wider (7 of 12 columns); the
	others take 5, or the full row for a list of cards. Each keeps its own height.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon, { type IconName } from './Icon.svelte';
	import MonitorCap from './MonitorCap.svelte';

	interface Props {
		id: string;
		title: string;
		text: string;
		icon: IconName;
		span?: 5 | 7 | 12;
		cap?: readonly [string, string];
		children: Snippet;
	}

	let { id, title, text, icon, span = 5, cap, children }: Props = $props();
</script>

<section class="entry span-{span}" aria-labelledby="{id}-title">
	{#if cap}<MonitorCap name={cap[0]} size={cap[1]} />{/if}
	<h2 id="{id}-title"><Icon name={icon} />{title}</h2>
	<p class="text">{text}</p>
	<div class="in">{@render children()}</div>
</section>

<style>
	.entry {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: var(--space-6);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-surface);
	}
	.span-5 {
		grid-column: span 5;
	}
	.span-7 {
		grid-column: span 7;
	}
	.span-12 {
		grid-column: span 12;
	}
	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		font-size: var(--text-title);
	}
	.text {
		max-width: 52ch;
		margin-bottom: var(--space-5);
		color: var(--color-text-muted);
	}
	.in {
		display: grid;
		gap: var(--space-5);
		justify-items: start;
		width: 100%;
	}
	@media (max-width: 59.9375rem) {
		.entry {
			grid-column: auto;
		}
	}
	@media (max-width: 47.4375rem) {
		.entry {
			padding: var(--space-5);
		}
	}
</style>
