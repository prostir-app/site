<!--
	The top bar, sticky: the app's name as a link home, the five sections (the current one
	underlined), then search, language, theme and the code on GitHub. On a tablet or a
	phone the sections move to the bottom bar; on a phone the tools keep only their icons.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import type { Locale } from '#lib/paraglide/runtime.js';
	import { SECTIONS, REPO, type SectionKey } from '#lib/site/nav.ts';
	import { href } from '#lib/site/href.ts';
	import Icon from './Icon.svelte';
	import LangSwitcher from './LangSwitcher.svelte';
	import ThemeToggle from './ThemeToggle.svelte';

	interface Props {
		/** The page's address in English. */
		path: string;
		/** The languages the page is written in. */
		available: readonly Locale[];
		/** The section the page belongs to; "home" on the home page. */
		current?: SectionKey | 'home';
	}

	let { path, available, current }: Props = $props();
</script>

<header class="header" data-header data-pagefind-ignore>
	<div class="inner">
		<a class="brand" href={href('/')} aria-label={m.header_home()} aria-current={current === 'home' ? 'page' : undefined}>
			<img src="/icon.svg" alt="" width="28" height="28">
			<span translate="no">Prostir</span>
		</a>
		<nav class="sections" aria-label={m.nav_label()}>
			<ul>
				{#each SECTIONS as s (s.key)}
					<li><a href={href(s.path)} aria-current={s.key === current ? 'page' : undefined}>{s.label()}</a></li>
				{/each}
			</ul>
		</nav>
		<div class="tools">
			<button type="button" class="tool search" data-open-search data-needs-js aria-keyshortcuts="/">
				<Icon name="search" /><span class="text">{m.search()}</span>
			</button>
			<LangSwitcher {path} {available} />
			<ThemeToggle />
			<a class="tool github" href={REPO}>
				<Icon name="opensource" /><span class="text">{m.github()}</span>
			</a>
		</div>
	</div>
</header>

<style>
	.header {
		position: sticky;
		top: 0;
		z-index: 40;
		background: var(--color-surface);
		border-bottom: var(--stroke) solid var(--color-border);
	}
	.inner {
		display: flex;
		align-items: center;
		gap: var(--space-5);
		max-width: var(--width-wide);
		margin: 0 auto;
		padding: var(--space-1) var(--space-4);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 2.75rem;
		color: var(--color-text);
		font-size: var(--text-h3);
		font-weight: var(--weight-heading);
		text-decoration: none;
	}
	.sections {
		margin-inline-end: auto;
	}
	.sections ul {
		display: flex;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.sections a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		padding: 0 var(--space-3);
		border-radius: var(--radius);
		color: var(--color-text);
		font-size: var(--text-body);
		font-weight: var(--weight-medium);
		text-decoration: none;
	}
	.sections a:hover {
		background: var(--color-control);
	}
	.sections a[aria-current='page'] {
		color: var(--color-accent-ink);
		border-radius: var(--radius) var(--radius) 0 0;
		box-shadow: inset 0 -2px 0 var(--color-accent);
	}
	.tools {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}
	.tool {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.375rem;
		min-width: 2.75rem;
		min-height: 2.75rem;
		padding: 0 0.625rem;
		border: 0;
		border-radius: var(--radius);
		background: transparent;
		color: var(--color-text);
		font: inherit;
		font-size: var(--text-small);
		font-weight: var(--weight-strong);
		text-decoration: none;
		cursor: pointer;
	}
	.tool:hover {
		background: var(--color-control);
	}
	.search {
		gap: var(--space-2);
		padding: 0 var(--space-3);
		border: var(--stroke) solid var(--color-border);
		color: var(--color-text-muted);
		font-weight: var(--weight-medium);
	}
	@media (max-width: 73.75rem) {
		.github .text {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}
	/* The sections need about 56rem in Ukrainian; below that they go to the bottom bar. */
	@media (max-width: 67.4375rem) {
		.search .text {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}
	@media (max-width: 62.4375rem) {
		.brand {
			margin-inline-end: auto;
		}
		.sections {
			display: none;
		}
	}
	@media (max-width: 47.4375rem) {
		.inner {
			gap: var(--space-2);
		}
		.search {
			border: 0;
		}
		.text {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
</style>
