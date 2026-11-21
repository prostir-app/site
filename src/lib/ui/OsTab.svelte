<!-- One system inside OsTabs; its name comes from the items given to OsTabs. -->
<script lang="ts">
	import { getContext, type Snippet } from 'svelte';
	import { OS_TABS, type OsTabsContext } from './OsTabs.svelte';

	let { os, children }: { os: string; children: Snippet } = $props();

	const tabs = getContext<OsTabsContext>(OS_TABS);
	if (!tabs) throw new Error('OsTab must be inside OsTabs');
	const item = $derived(tabs.items().find((i) => i.id === os));
	const tag = $derived(`h${tabs.level()}`);
</script>

<div class="panel" id={tabs.panelId(os)} data-os={os} data-shown={tabs.shown() === os ? '' : undefined}>
	<svelte:element this={tag} class="heading" translate={item?.own ? 'no' : undefined}>{item?.label ?? os}</svelte:element>
	{@render children()}
</div>

<style>
	/* With the script the tabs show one system: the others are hidden from the first paint,
	   not laid out and then hidden (a long page laid out twice). Without it, all show. */
	:global(html.js) :global([data-os-tabs]:not([data-ready])) .panel:not([data-shown]) {
		display: none;
	}
	.panel > :global(:last-child) {
		margin-bottom: 0;
	}
	.panel :global(p) {
		margin: var(--space-3) 0 0;
	}
	.heading {
		margin: var(--space-5) 0 var(--space-1);
		font-size: 1.05em;
	}
	/* With tabs (the script), the selected tab names the panel; the heading stays for
	   screen readers. */
	:global(html.js) .heading {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
