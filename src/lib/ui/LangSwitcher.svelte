<!--
	The other languages of the site, each leading to this same page in it. With two
	languages it is one short link (the other language's own short name: Eng, Укр); with
	more, a list in a details element.
	A language the page is not translated into says so: there the page is shown in English.
	Works without a script.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, locales, localizeHref, type Locale } from '#lib/paraglide/runtime.js';

	interface Props {
		/** The page's address in English. */
		path: string;
		/** The languages the page is written in. */
		available: readonly Locale[];
	}

	let { path, available }: Props = $props();
	const current = getLocale();
	const others = locales.filter((l) => l !== current);
	const name = (l: Locale) => m.meta_language_name({}, { locale: l });
	const short = (l: Locale) => m.meta_language_short({}, { locale: l });
	const english = (l: Locale) => !available.includes(l);
</script>

{#if others.length === 1 && others[0]}
	{@const l = others[0]}
	<a class="one" href={localizeHref(path, { locale: l })} hreflang={l} lang={l}>
		<span class="visually-hidden">{name(l)}{#if english(l)}<span lang={current}> ({m.lang_in_english()})</span>{/if}</span>
		<span aria-hidden="true" translate="no">{short(l)}</span>
	</a>
{:else}
	<details class="lang">
		<summary>
			<span class="visually-hidden">{m.lang_label()}:</span>
			<span translate="no">{short(current)}</span>
		</summary>
		<ul>
			{#each locales as l (l)}
				<li>
					<a href={localizeHref(path, { locale: l })} hreflang={l} lang={l} aria-current={l === current ? 'page' : undefined}>
						{name(l)}{#if english(l)}&nbsp;<span class="note" lang={current}>({m.lang_in_english()})</span>{/if}
					</a>
				</li>
			{/each}
		</ul>
	</details>
{/if}

<style>
	.one,
	summary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		padding: 0 0.625rem;
		border-radius: var(--radius);
		color: var(--color-text);
		font-size: var(--text-small);
		font-weight: var(--weight-strong);
		text-decoration: none;
		cursor: pointer;
	}
	.one:hover,
	summary:hover {
		background: var(--color-control);
	}
	.lang {
		position: relative;
	}
	summary {
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	ul {
		position: absolute;
		inset-inline-end: 0;
		top: calc(100% + var(--space-1));
		z-index: 50;
		min-width: 12rem;
		margin: 0;
		padding: var(--space-1);
		list-style: none;
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
		box-shadow: 0 6px 24px var(--color-shadow);
	}
	ul a {
		display: flex;
		align-items: center;
		min-height: 2.5rem;
		padding: 0 var(--space-3);
		border-radius: var(--radius-small);
		color: var(--color-text);
		text-decoration: none;
	}
	ul a:hover {
		background: var(--color-control-hover);
	}
	ul a[aria-current] {
		font-weight: var(--weight-strong);
		color: var(--color-accent-ink);
	}
	.note {
		color: var(--color-text-muted);
	}
</style>
