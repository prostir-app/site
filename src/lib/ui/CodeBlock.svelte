<!--
	Code or commands, coloured at build time. Shell commands get a "$" prompt drawn by
	CSS, so selecting or copying the text never takes it along. "Copy" appears only
	with the script.
-->
<script lang="ts">
	import { highlight, type CodeLang } from './highlight.ts';

	interface Props {
		code: string;
		lang?: CodeLang;
		/** Shown above the code; "Terminal" for shell commands by default. */
		label?: string;
		copyLabel?: string;
		copiedLabel?: string;
	}

	let { code, lang = 'sh', label, copyLabel = 'Copy', copiedLabel = 'Copied' }: Props = $props();

	const html = $derived(highlight(code, lang));
	const title = $derived(label ?? (lang === 'sh' ? 'Terminal' : lang === 'text' ? '' : lang.toUpperCase()));
</script>

<div class="code" data-code>
	<div class="bar">
		<span class="title">{title}</span>
		<button type="button" class="copy" data-copy data-copied={copiedLabel} hidden>{copyLabel}</button>
		<span class="visually-hidden" role="status"></span>
	</div>
	<!-- The HTML comes from Shiki, made from text in this repository. tabindex lets the
	     keyboard scroll a long line (WCAG 2.1.1). -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre class={lang} tabindex="0"><code>{@html html}</code></pre>
</div>

<style>
	.code {
		margin-block: var(--space-m);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-well);
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-xs);
		min-height: 2.5rem;
		padding: var(--space-2xs) var(--space-2xs) 0 var(--space-m);
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
	.copy {
		min-height: 2rem;
		min-width: 4.5rem;
		padding: var(--space-2xs) var(--space-s);
		border: var(--stroke) solid var(--color-control-border);
		border-radius: var(--radius-small);
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
		cursor: pointer;
		transition: background-color var(--motion-hover);
	}
	.copy:hover {
		background: var(--color-control-hover);
	}
	.copy[hidden] {
		display: none;
	}
	pre {
		margin: 0;
		padding: var(--space-xs) var(--space-m) var(--space-s);
		overflow-x: auto;
		font-size: var(--text-small);
		line-height: 1.6;
		tab-size: 4;
	}
	pre:focus-visible {
		outline-offset: -2px;
	}
	.sh :global(.cmd)::before {
		content: '$ ';
		color: var(--color-text-muted);
	}
	pre :global(.t-comment) {
		color: var(--color-text-muted);
		font-style: italic;
	}
	pre :global(.t-keyword),
	pre :global(.t-function) {
		color: var(--color-accent-ink);
	}
	pre :global(.t-string),
	pre :global(.t-string-expression) {
		color: var(--color-text);
	}
</style>
