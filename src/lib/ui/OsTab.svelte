<!-- One system inside OsTabs; its name comes from the items given to OsTabs. -->
<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import { OS_TABS, type OsTabsContext } from './OsTabs.svelte';

	let { os, children }: { os: string; children: Snippet } = $props();

	const tabs = getContext<OsTabsContext>(OS_TABS);
	if (!tabs) throw new Error('OsTab must be inside OsTabs');
	const label = $derived(tabs.items().find((i) => i.id === os)?.label ?? os);
	const tag = $derived(`h${tabs.level()}`);
</script>

<div class="panel" id="{tabs.uid}-{os}" data-os={os}>
	<svelte:element this={tag} class="heading">{label}</svelte:element>
	{@render children()}
</div>

<style>
	.panel {
		margin-block-end: var(--space-s);
		padding: var(--space-m);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-surface);
	}
	.panel > :global(:last-child) {
		margin-block-end: 0;
	}
	.heading {
		margin-block: 0 var(--space-xs);
		font-size: var(--text-h3);
	}
	.heading + :global(*) {
		margin-block-start: 0;
	}
	/* With tabs, the selected tab names the panel; the heading stays for screen readers. */
	:global([data-os-tabs][data-ready]) .heading {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
