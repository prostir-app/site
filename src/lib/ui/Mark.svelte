<!--
	One answer in a comparison: a symbol and a word, never colour alone. "No reliable data"
	is its own answer, not a "No". fill marks a cell nobody has checked yet: a visible
	placeholder, never shown as an answer.
-->
<script lang="ts" module>
	import { m } from '#lib/paraglide/messages.js';
	import type { IconName } from './Icon.svelte';

	export type MarkValue = 'yes' | 'partial' | 'no' | 'unknown' | 'fill';
	/** The plain word for each answer, in the page's language. */
	export const markWord: Record<MarkValue, () => string> = {
		yes: m.mark_yes,
		partial: m.mark_partial,
		no: m.mark_no,
		unknown: m.mark_unknown,
		fill: m.mark_fill
	};
	const ICON: Record<Exclude<MarkValue, 'fill'>, IconName> = {
		yes: 'mark-yes',
		partial: 'mark-part',
		no: 'mark-no',
		unknown: 'mark-nodata'
	};
</script>

<script lang="ts">
	import Icon from './Icon.svelte';

	interface Props {
		value: MarkValue;
		/** Replaces the plain word, for answers like "Existing screens only". */
		word?: string;
		/** A few words under it, such as "on the paid plan". */
		note?: string;
	}

	let { value, word, note }: Props = $props();
</script>

{#if value === 'fill'}
	<span class="mark fill">[{markWord.fill()}]</span>
{:else}
	<span class="mark {value}"><Icon name={ICON[value]} size="s" /><span>{word ?? markWord[value]()}</span></span>
{/if}
{#if note}<span class="note">{note}</span>{/if}

<style>
	.mark {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		font-weight: var(--weight-medium);
	}
	.yes :global(.icon) {
		color: var(--color-ok);
	}
	.partial :global(.icon) {
		color: var(--color-seam);
	}
	.no :global(.icon),
	.unknown :global(.icon) {
		color: var(--color-text-muted);
	}
	.unknown {
		color: var(--color-text-muted);
		font-weight: var(--weight-body);
	}
	.fill {
		padding: 2px var(--space-2);
		border: 1.5px dashed var(--color-control-border);
		border-radius: var(--radius-small);
		color: var(--color-text-muted);
		font-size: var(--text-xs);
	}
	.note {
		display: block;
		margin-top: 2px;
		font-size: var(--text-xs);
		color: var(--color-text-muted);
	}
</style>
