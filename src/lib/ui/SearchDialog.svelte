<!--
	Site search: a static index (Pagefind) built from the pages of this language. Nothing
	loads until the dialog opens (the header button or the / key). The status line says
	what is happening: ready, loading, how many found, nothing found (with what to try),
	or that search did not load (pointing to the site map). Escape closes it.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import Icon from './Icon.svelte';
	import searchUrl from './search.js?url';
</script>

<dialog class="search" id="search" aria-labelledby="search-title" data-script={searchUrl} data-pagefind-ignore>
	<div class="head">
		<h2 id="search-title" class="visually-hidden">{m.search_label()}</h2>
		<Icon name="search" />
		<label for="search-q" class="visually-hidden">{m.search_label()}</label>
		<input id="search-q" type="search" placeholder={m.search_placeholder()} autocomplete="off" spellcheck="false">
		<button type="button" class="close" data-close>{m.close()}</button>
	</div>
	<p
		class="state"
		role="status"
		data-idle={m.search_idle()}
		data-loading={m.search_loading()}
		data-empty={m.search_empty({ query: '%q' })}
		data-error={m.search_error()}
		data-count={m.search_count({ count: '%n' })}
	>
		{m.search_idle()}
	</p>
	<ol class="results"></ol>
</dialog>

<style>
	.search {
		width: min(45rem, calc(100vw - 1.5rem));
		max-height: min(40rem, calc(100dvh - 3rem));
		margin-top: 4.5rem;
		padding: 0;
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-surface);
		color: var(--color-text);
	}
	.search::backdrop {
		background: var(--color-backdrop);
	}
	.head {
		position: sticky;
		top: 0;
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		border-bottom: var(--stroke) solid var(--color-border);
		background: var(--color-surface);
		color: var(--color-text-muted);
	}
	.head:focus-within {
		box-shadow: inset 0 -2px 0 var(--color-focus);
	}
	input {
		flex: 1;
		min-width: 0;
		min-height: 2.75rem;
		border: 0;
		background: transparent;
		color: var(--color-text);
		font: inherit;
		font-size: var(--text-h3);
	}
	/* The field's underline (above) is its focus mark. */
	input:focus-visible {
		outline: 0;
	}
	.close {
		min-height: 2.75rem;
		padding: 0 var(--space-4);
		border: 0;
		border-radius: var(--radius);
		background: var(--color-control);
		color: var(--color-text);
		font: inherit;
		font-weight: var(--weight-strong);
		cursor: pointer;
	}
	.state {
		margin: 0;
		padding: var(--space-3) var(--space-5);
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
	.results {
		margin: 0;
		padding: 0 var(--space-3) var(--space-3);
		list-style: none;
	}
	.results :global(a) {
		display: block;
		padding: var(--space-3);
		border-radius: var(--radius);
		color: var(--color-text);
		text-decoration: none;
	}
	.results :global(a:hover),
	.results :global(a:focus-visible) {
		background: var(--color-control);
	}
	.results :global(strong) {
		display: block;
		margin-bottom: var(--space-1);
		color: var(--color-accent-ink);
		font-weight: var(--weight-strong);
	}
	.results :global(span) {
		display: block;
		font-size: var(--text-small);
		line-height: var(--line-tight);
		color: var(--color-text-muted);
	}
	.results :global(mark) {
		background: color-mix(in srgb, var(--color-seam) 30%, transparent);
		color: inherit;
		border-radius: 2px;
	}
</style>
