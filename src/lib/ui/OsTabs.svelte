<!--
	The same step for several systems. Without a script every system is shown under its
	own heading, one after another. With enhance.js they become tabs (the ARIA tab
	pattern); the choice is kept for other pages, and a link ending in #fedora opens
	that system.

	<OsTabs items={[{ id: 'arch', label: 'Arch' }, { id: 'fedora', label: 'Fedora' }]}>
		<OsTab os="arch">...</OsTab>
		<OsTab os="fedora">...</OsTab>
	</OsTabs>
-->
<script lang="ts" module>
	export interface OsItem {
		/** As in the address: arch, fedora, debian-ubuntu. */
		id: string;
		label: string;
		/** The label is a system's own name, the same in every language. */
		own?: boolean;
	}
	export interface OsTabsContext {
		/** The id of a system's panel. */
		panelId: (os: string) => string;
		items: () => OsItem[];
		level: () => 2 | 3 | 4;
		/** The system shown before the visitor picks one. */
		shown: () => string | undefined;
	}
	export const OS_TABS = Symbol('os-tabs');
</script>

<script lang="ts">
	import { setContext, type Snippet } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		items: OsItem[];
		/** Heading level of each system when the tabs are not active. */
		level?: 2 | 3 | 4;
		/** Panels take the bare system id, so /install/#fedora is a real anchor. One group per page. */
		anchors?: boolean;
		/** The system shown until the visitor picks one. */
		initial?: string;
		children: Snippet;
	}

	let { items, level = 3, anchors = false, initial, children }: Props = $props();
	const uid = $props.id();
	const panelId = (os: string) => (anchors ? os : `${uid}-${os}`);

	setContext<OsTabsContext>(OS_TABS, { panelId, items: () => items, level: () => level, shown: () => initial ?? items[0]?.id });
</script>

<div class="os-tabs" data-os-tabs data-initial={initial}>
	<div class="list" role="tablist" aria-label={m.os_tabs_label()} hidden>
		{#each items as item, i (item.id)}
			<button
				type="button"
				role="tab"
				id="{uid}-tab-{item.id}"
				aria-controls={panelId(item.id)}
				aria-selected={i === 0}
				tabindex={i === 0 ? 0 : -1}
				translate={item.own ? 'no' : undefined}>{item.label}</button
			>
		{/each}
	</div>
	{@render children()}
</div>

<style>
	.os-tabs {
		margin-block: var(--space-4);
	}
	/* One row. When the systems do not fit, the row scrolls sideways and the cut edge of
	   the next tab shows there is more. The padding keeps the focus ring inside the box
	   that scrolls. */
	.list {
		display: flex;
		gap: 0.375rem;
		margin: 0 -2px var(--space-2);
		padding: 2px 2px var(--space-2);
		overflow-x: auto;
		overscroll-behavior-inline: contain;
		scrollbar-width: thin;
	}
	/* the row is drawn from the first paint when the script will make it work, so the
	   page does not move when it does */
	.list[hidden]:not(:global(html.js) .list) {
		display: none;
	}
	[role='tab'] {
		flex: none;
		white-space: nowrap;
		min-height: 2.75rem;
		padding: 0 var(--space-4);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
		font-weight: var(--weight-medium);
		cursor: pointer;
		transition: background-color var(--motion-hover);
	}
	[role='tab']:hover {
		background: var(--color-control);
	}
	[role='tab'][aria-selected='true'] {
		background: var(--color-accent);
		border-color: var(--color-accent);
		color: var(--color-accent-text);
	}
</style>
