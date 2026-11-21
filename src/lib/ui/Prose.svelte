<!--
	The text of a page written in Markdown (content/<code>/...md): sections under h2,
	paragraphs to a readable measure, numbered lists as steps with round numbers, tables,
	and answers (h3 with a "#" link to share) on help pages. Content uses no classes or
	styles of its own; everything it looks like is here. Only the Markdown's own elements
	(no class) are styled; the UI kit's components inside keep their own look.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { answers = false, children }: { answers?: boolean; children: Snippet } = $props();
</script>

<div class="prose" class:answers>{@render children()}</div>

<style>
	.prose :global(h2) {
		margin: var(--space-7) 0 var(--space-4);
		scroll-margin-top: 5rem;
	}
	.prose > :global(h2:first-child) {
		margin-top: 0;
	}
	.prose :global(h3) {
		margin: var(--space-5) 0 var(--space-2);
		scroll-margin-top: 5rem;
	}
	.prose > :global(:is(p, ul):not([class])),
	.prose > :global(:is(ul, ol):not([class])) > :global(li) {
		max-width: var(--width-measure);
	}
	.prose > :global(ul:not([class])) {
		margin: 0 0 var(--space-4);
		padding-inline-start: 1.2em;
		display: grid;
		gap: var(--space-3);
	}
	.prose > :global(:is(ul, ol):not([class])) > :global(li) {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	/* Numbered lists are steps: a round number beside each. */
	.prose > :global(ol:not([class])) {
		display: grid;
		gap: var(--space-5);
		margin: 0 0 var(--space-5);
		padding: 0;
		list-style: none;
		counter-reset: step;
	}
	.prose > :global(ol:not([class]) > li) {
		position: relative;
		padding-inline-start: 3rem;
		counter-increment: step;
	}
	.prose > :global(ol:not([class]) > li)::before {
		content: counter(step);
		position: absolute;
		inset-inline-start: 0;
		top: -2px;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--color-control);
		color: var(--color-text);
		font-weight: var(--weight-heading);
		font-size: var(--text-small);
	}
	.prose > :global(table:not([class])) {
		width: 100%;
		max-width: 38.75rem;
		margin: 0 0 var(--space-4);
		border-collapse: collapse;
		font-size: var(--text-body);
	}
	.prose > :global(table:not([class])) :global(:is(th, td)) {
		padding: var(--space-3) var(--space-4) var(--space-3) 0;
		text-align: start;
		vertical-align: top;
		border-bottom: var(--stroke) solid var(--color-border);
	}
	.prose > :global(table:not([class])) :global(th) {
		font-weight: var(--weight-strong);
	}
	.prose :global(td code) {
		overflow-wrap: anywhere;
	}
	/* Help: each answer under its question, a line above, a "#" link to share it. */
	.answers :global(h2) {
		margin-top: var(--space-8);
	}
	.answers :global(h3) {
		display: flex;
		align-items: baseline;
		gap: var(--space-2);
		margin: 0;
		padding-top: var(--space-5);
		border-top: var(--stroke) solid var(--color-border);
		overflow-wrap: anywhere;
	}
	.answers :global(h3 + p) {
		margin-top: var(--space-3);
	}
	.answers :global(h3:target) {
		background: linear-gradient(90deg, color-mix(in srgb, var(--color-accent) 8%, transparent), transparent 70%);
		padding-inline-start: var(--space-4);
		border-radius: var(--radius);
	}
	.prose :global(.anchor) {
		display: inline-grid;
		place-items: center;
		min-width: 2rem;
		min-height: 2rem;
		margin-inline-start: auto;
		border-radius: var(--radius-small);
		color: var(--color-text-muted);
		font-weight: var(--weight-medium);
		text-decoration: none;
	}
	.prose :global(.anchor:hover) {
		background: var(--color-control);
		color: var(--color-text);
	}
</style>
