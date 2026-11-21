<!--
	On a phone or a tablet, the places people need in thumb reach: Install (the main action), Compare,
	Help and "All" (the site map; it needs the script, so without it the bar has three).
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { SECTIONS, type SectionKey } from '#lib/site/nav.ts';
	import { href } from '#lib/site/href.ts';
	import Icon from './Icon.svelte';

	let { current }: { current?: SectionKey | 'home' } = $props();
	const shown = SECTIONS.filter((s) => s.icon);
</script>

<nav class="bar" aria-label={m.nav_quick()} data-bottombar data-pagefind-ignore>
	{#each shown as s (s.key)}
		<a class:main={s.key === 'install'} href={href(s.path)} aria-current={s.key === current ? 'page' : undefined}>
			{#if s.icon}<Icon name={s.icon} />{/if}<span>{(s.short ?? s.label)()}</span>
		</a>
	{/each}
	<button type="button" data-open-map data-needs-js><Icon name="map" /><span>{m.nav_all_short()}</span></button>
</nav>

<style>
	.bar {
		display: none;
	}
	@media (max-width: 62.4375rem) {
		.bar {
			position: fixed;
			z-index: 50;
			inset-inline: 0;
			bottom: 0;
			display: grid;
			grid-template-columns: 1.4fr 1fr 1fr 1fr;
			gap: 0.375rem;
			padding: var(--space-2) max(0.625rem, calc(50% - 20rem)) calc(var(--space-2) + env(safe-area-inset-bottom));
			background: var(--color-surface);
			border-top: var(--stroke) solid var(--color-border);
		}
		:global(html:not(.js)) .bar {
			grid-template-columns: 1.4fr 1fr 1fr;
		}
		a,
		button {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: 2px;
			min-height: 3.25rem;
			border: 0;
			border-radius: var(--radius);
			background: transparent;
			color: var(--color-text);
			font: inherit;
			font-size: 0.75rem;
			font-weight: var(--weight-strong);
			text-decoration: none;
			cursor: pointer;
		}
		a[aria-current='page']:not(.main) {
			color: var(--color-accent-ink);
		}
		.main {
			flex-direction: row;
			gap: 0.375rem;
			background: var(--color-accent);
			color: var(--color-accent-text);
			font-size: 0.85rem;
		}
		/* The page stays readable above the bar. */
		:global(body) {
			padding-bottom: calc(4.5rem + env(safe-area-inset-bottom));
		}
		:global(html) {
			scroll-padding-bottom: 5rem;
		}
	}
</style>
