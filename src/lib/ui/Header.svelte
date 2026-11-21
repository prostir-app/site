<!-- The top bar: the name of the app as a link home, and the language. -->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, localizeHref, type Locale } from '#lib/paraglide/runtime.js';
	import LangSwitcher from './LangSwitcher.svelte';

	interface Props {
		/** The page's address in English. */
		path: string;
		/** The languages the page is written in. */
		available: readonly Locale[];
	}

	let { path, available }: Props = $props();
</script>

<header class="header">
	<div class="inner">
		<a class="brand" href={localizeHref('/', { locale: getLocale() })} aria-label={m.header_home()}>
			<img src="/icon.svg" alt="" width="32" height="32">
			<span translate="no">Prostir</span>
		</a>
		<LangSwitcher {path} {available} />
	</div>
</header>

<style>
	.header {
		background: var(--color-surface);
		border-block-end: var(--stroke) solid var(--color-border);
	}
	.inner {
		display: flex;
		align-items: center;
		gap: var(--space-l);
		min-height: 3.5rem;
		max-width: var(--width-page);
		margin-inline: auto;
		padding-inline: var(--width-gutter);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-xs);
		min-height: 2.75rem;
		color: var(--color-text);
		font-weight: 600;
		font-size: 1.125rem;
		text-decoration: none;
	}
	.brand img {
		width: 2rem;
		height: 2rem;
	}
</style>
