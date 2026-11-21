<!--
	Every language of the site, each leading to this same page in it. A language the page
	is not translated into says so: there the page is shown in English. Works without a
	script (a details element).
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
	const name = (l: Locale) => m.meta_language_name({}, { locale: l });
</script>

<details class="lang">
	<summary>
		<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
			<circle cx="8" cy="8" r="6.25" />
			<path d="M1.75 8h12.5M8 1.75c-1.9 1.8-2.75 3.9-2.75 6.25S6.1 12.45 8 14.25c1.9-1.8 2.75-3.9 2.75-6.25S9.9 3.55 8 1.75z" />
		</svg>
		<span class="visually-hidden">{m.lang_label()}:</span>
		<span>{name(current)}</span>
	</summary>
	<ul>
		{#each locales as l (l)}
			<li>
				<a
					href={localizeHref(path, { locale: l })}
					hreflang={l}
					lang={l}
					aria-current={l === current ? 'page' : undefined}
				>
					{name(l)}{#if !available.includes(l)}&nbsp;<span class="note" lang={current}>({m.lang_in_english()})</span>{/if}
				</a>
			</li>
		{/each}
	</ul>
</details>

<style>
	.lang {
		position: relative;
		margin-inline-start: auto;
		font-size: var(--text-small);
	}
	summary {
		display: inline-flex;
		align-items: center;
		gap: var(--space-xs);
		min-height: 2.5rem;
		padding-inline: var(--space-s);
		border: var(--stroke) solid var(--color-control-border);
		border-radius: var(--radius);
		background: var(--color-surface);
		cursor: pointer;
		list-style: none;
		transition: background-color var(--motion-hover);
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary:hover {
		background: var(--color-control-hover);
	}
	svg {
		width: 1.125em;
		height: 1.125em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.3;
	}
	ul {
		position: absolute;
		inset-inline-end: 0;
		inset-block-start: calc(100% + var(--space-2xs));
		z-index: 20;
		min-width: 12rem;
		margin: 0;
		padding: var(--space-2xs);
		list-style: none;
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
		box-shadow: 0 6px 24px var(--color-shadow);
	}
	a {
		display: flex;
		align-items: center;
		min-height: 2.5rem;
		padding-inline: var(--space-s);
		border-radius: var(--radius-small);
		color: var(--color-text);
		text-decoration: none;
	}
	a:hover {
		background: var(--color-control-hover);
	}
	a[aria-current] {
		font-weight: 600;
		color: var(--color-accent-ink);
	}
	.note {
		color: var(--color-text-muted);
	}
</style>
