<!--
	One answer in a comparison: a symbol and a word, never colour alone. "No reliable
	data" is its own answer, not a "No".
-->
<script lang="ts" module>
	import { m } from '#lib/paraglide/messages.js';

	export type MarkValue = 'yes' | 'partial' | 'no' | 'unknown';
	/** The plain word for each answer, in the page's language. */
	export const markWord: Record<MarkValue, () => string> = {
		yes: m.mark_yes,
		partial: m.mark_partial,
		no: m.mark_no,
		unknown: m.mark_unknown
	};
</script>

<script lang="ts">
	interface Props {
		value: MarkValue;
		/** Replaces the plain word, for answers like "Existing screens only". */
		word?: string;
		/** A few words under it, such as "on the paid plan". */
		note?: string;
	}

	let { value, word, note }: Props = $props();
</script>

<span class="mark {value}">
	<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
		{#if value === 'yes'}
			<path d="M3 8.5l3 3 7-7" class="line" />
		{:else if value === 'partial'}
			<circle cx="8" cy="8" r="6" class="ring" />
			<path d="M8 2a6 6 0 0 1 0 12z" class="fill" />
		{:else if value === 'no'}
			<path d="M4 4l8 8M12 4l-8 8" class="line" />
		{:else}
			<circle cx="8" cy="8" r="6" class="ring dashed" />
		{/if}
	</svg>
	<span class="text">
		<span class="word">{word ?? markWord[value]()}</span>
		{#if note}<span class="note">{note}</span>{/if}
	</span>
</span>

<style>
	.mark {
		display: inline-flex;
		align-items: flex-start;
		gap: var(--space-xs);
		line-height: 1.3;
	}
	svg {
		flex: none;
		width: 1em;
		height: 1em;
		margin-block-start: 0.1em;
	}
	.line {
		fill: none;
		stroke: currentColor;
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.ring {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
	}
	.dashed {
		stroke-width: 1.6;
		stroke-dasharray: 2.5 2;
	}
	.fill {
		fill: currentColor;
	}
	.yes svg {
		color: var(--color-ok);
	}
	.partial svg {
		color: var(--color-warning);
	}
	.no svg {
		color: var(--color-danger);
	}
	.unknown svg {
		color: var(--color-text-muted);
	}
	.word {
		font-weight: 500;
	}
	.unknown .word {
		font-weight: 400;
		color: var(--color-text-muted);
	}
	.note {
		display: block;
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
</style>
