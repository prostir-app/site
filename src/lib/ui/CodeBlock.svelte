<!--
	Code or commands, coloured at build time, dark in both themes like a terminal. A bar
	above the code names it ("Terminal" for shell) and holds Copy, which appears only with
	the script; if the browser refuses, the status line says to copy by hand. Shell
	commands get a "$" prompt drawn by CSS, so copying never takes it along.
	compact: smaller type and a capped height, for a monitor of the hero scene.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import Icon from './Icon.svelte';
	import { highlight, type CodeLang } from './highlight.ts';

	interface Props {
		code: string;
		lang?: CodeLang;
		/** Shown above the code; "Terminal" for shell commands by default. */
		label?: string;
		compact?: boolean;
		/** Other versions of the code, keyed by id, that a control can switch to (the hero's system chips). */
		variants?: Record<string, string>;
	}

	let { code, lang = 'sh', label, compact = false, variants }: Props = $props();

	const html = $derived(highlight(code, lang));
	const title = $derived(label ?? (lang === 'sh' ? m.code_terminal() : lang === 'text' ? '' : lang.toUpperCase()));
	const alt = $derived(variants ? Object.entries(variants).map(([k, v]) => [k, highlight(v, lang)]) : []);
</script>

<div class="code" class:compact data-code>
	<div class="bar">
		<span>{title}</span>
		<button type="button" class="copy" data-copy data-copied={m.code_copied()} data-failed={m.code_copy_failed()} data-needs-js>
			<Icon name="copy" size="s" /><span>{m.code_copy()}</span>
		</button>
	</div>
	<!-- The HTML comes from Shiki, made from text in this repository. tabindex lets the
	     keyboard scroll a long line (WCAG 2.1.1). -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre class={lang} tabindex="0"><code data-variants={alt.length ? '' : undefined}>{@html html}</code></pre>
	{#each alt as [key, h] (key)}
		<template data-variant={key}>{@html h}</template>
	{/each}
	<p class="status" role="status"></p>
</div>

<style>
	.code {
		margin: var(--space-3) 0 0;
		border-radius: var(--radius);
		overflow: hidden;
		background: var(--color-code-bg);
		color: var(--color-code-text);
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 2.75rem;
		padding: 0 0.375rem 0 0.875rem;
		background: var(--color-code-bar);
		font-size: var(--text-xs);
	}
	.copy {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: 2.75rem;
		padding: 0 0.625rem;
		border: var(--stroke) solid var(--color-code-border);
		border-radius: var(--radius-small);
		background: transparent;
		color: var(--color-code-text);
		font: inherit;
		cursor: pointer;
		transition: background-color var(--motion-hover);
	}
	.copy:hover {
		background: color-mix(in srgb, var(--color-code-text) 8%, transparent);
	}
	.copy:focus-visible {
		outline-color: var(--color-code-focus);
	}
	pre {
		margin: 0;
		padding: 0.875rem;
		overflow-x: auto;
		font-size: var(--text-small);
		line-height: 1.6;
		tab-size: 4;
	}
	pre:focus-visible {
		outline-color: var(--color-code-focus);
		outline-offset: -3px;
	}
	.compact pre {
		max-height: 10.5em;
		padding: var(--space-3);
		font-size: var(--text-xs);
	}
	.compact .bar {
		min-height: 2.5rem;
	}
	.status {
		margin: 0;
		padding: 0 0.875rem;
		font-size: var(--text-xs);
		color: var(--color-code-fail);
	}
	.status:not(:empty) {
		padding-bottom: 0.625rem;
	}
	/* "Copied" is for screen readers; the button already shows it. */
	.status:global(.done) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.sh :global(.cmd)::before {
		content: '$ ';
		color: var(--color-code-muted);
	}
	pre :global(.t-comment) {
		color: var(--color-code-muted);
		font-style: italic;
	}
	pre :global(.t-keyword),
	pre :global(.t-function) {
		color: var(--color-code-focus);
	}
</style>
