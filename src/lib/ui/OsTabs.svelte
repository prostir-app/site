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
	}
	export interface OsTabsContext {
		uid: string;
		items: () => OsItem[];
		level: () => 2 | 3 | 4;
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
		children: Snippet;
	}

	let { items, level = 3, children }: Props = $props();
	const uid = $props.id();

	setContext<OsTabsContext>(OS_TABS, { uid, items: () => items, level: () => level });
</script>

<div class="os-tabs" data-os-tabs>
	<div class="list" role="tablist" aria-label={m.os_tabs_label()} hidden>
		{#each items as item, i (item.id)}
			<button
				type="button"
				role="tab"
				id="{uid}-tab-{item.id}"
				aria-controls="{uid}-{item.id}"
				aria-selected={i === 0}
				tabindex={i === 0 ? 0 : -1}>{item.label}</button
			>
		{/each}
	</div>
	{@render children()}
</div>

<style>
	.os-tabs {
		margin-block: var(--space-l);
	}
	/* One row. When the systems do not fit, the row scrolls sideways and the cut edge of
	   the next tab shows there is more. The padding keeps the focus ring inside the box
	   that scrolls. */
	.list {
		display: flex;
		gap: var(--space-xs);
		margin: calc(-1 * var(--space-2xs));
		margin-block-end: var(--space-xs);
		padding: var(--space-2xs);
		overflow-x: auto;
		overscroll-behavior-inline: contain;
		scrollbar-width: thin;
	}
	.list[hidden] {
		display: none;
	}
	[role='tab'] {
		flex: none;
		white-space: nowrap;
		min-height: 2.5rem;
		padding: var(--space-2xs) var(--space-m);
		border: var(--stroke) solid var(--color-control-border);
		border-radius: 999px;
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
		font-size: var(--text-small);
		cursor: pointer;
		transition: background-color var(--motion-hover);
	}
	[role='tab']:hover {
		background: var(--color-control-hover);
	}
	[role='tab'][aria-selected='true'] {
		background: var(--color-accent);
		border-color: var(--color-accent);
		color: var(--color-accent-text);
	}
</style>
