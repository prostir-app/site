<!--
	A short aside within the text. kind sets the symbol, the colour of the edge and the
	default title; "untranslated" says the page is shown in English.
-->
<script lang="ts" module>
	export type CalloutKind = 'note' | 'tip' | 'warning' | 'danger' | 'untranslated';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		kind?: CalloutKind;
		title?: string;
		children: Snippet;
	}

	let { kind = 'note', title, children }: Props = $props();

	const TITLES = {
		note: m.callout_note,
		tip: m.callout_tip,
		warning: m.callout_warning,
		danger: m.callout_danger,
		untranslated: m.callout_untranslated
	};
</script>

<div class="callout {kind}" role="note">
	<p class="title">
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			{#if kind === 'tip'}
				<path d="M8 1.5a4.5 4.5 0 0 0-2.5 8.25V12h5V9.75A4.5 4.5 0 0 0 8 1.5zM6 14h4" />
			{:else if kind === 'warning' || kind === 'danger'}
				<path d="M8 1.75L15 14H1zM8 6v4M8 11.75v.5" />
			{:else if kind === 'untranslated'}
				<path d="M2 3h7M5.5 1.5V3M3.5 3c.5 3 2.5 5 5 6M7.5 3c-.5 3-2.5 5-5 6M9 14.5l3-7 3 7M10 12.5h4" />
			{:else}
				<path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM8 7v4.5M8 4.5v.5" />
			{/if}
		</svg>
		<span>{title ?? TITLES[kind]()}</span>
	</p>
	<div class="body">{@render children()}</div>
</div>

<style>
	.callout {
		--edge: var(--color-accent);
		margin-block: var(--space-m);
		padding: var(--space-s) var(--space-m);
		border: var(--stroke) solid var(--color-border);
		border-inline-start: 4px solid var(--edge);
		border-radius: var(--radius);
		background: var(--color-surface);
	}
	.tip {
		--edge: var(--color-ok);
	}
	.warning {
		--edge: var(--color-warning);
	}
	.danger {
		--edge: var(--color-danger);
	}
	.untranslated {
		--edge: var(--color-control-border);
	}
	.title {
		display: flex;
		align-items: center;
		gap: var(--space-xs);
		margin-block-end: var(--space-2xs);
		font-weight: 600;
	}
	svg {
		flex: none;
		width: 1.125em;
		height: 1.125em;
		fill: none;
		stroke: var(--edge);
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.body > :global(:last-child) {
		margin-block-end: 0;
	}
</style>
