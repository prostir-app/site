<!--
	Features in rows, programs in columns. Each program's head has its mark: Prostir's own
	icon, a monogram where the brand rules ask for written consent to use the logo, or a
	logo where the rules allow it (a dashed "logo" slot until the file is added). The
	column of the program the page is about is lightly tinted.
	Wide screens: the table belongs to the page and its head row stays on top while the
	page scrolls. Narrow ones: it scrolls inside its own box, sideways and down, with the
	head row and the feature column in place. A link ending in #<program id> marks that
	program's column (enhance.js).
-->
<script lang="ts" module>
	import type { MarkValue } from './Mark.svelte';

	export interface ComparisonProduct {
		id: string;
		name: string;
		/** own: Prostir's icon; mono: a monogram; logo: the product's logo. */
		mark: 'own' | 'mono' | 'logo';
		mono?: string;
		/** A logo file, once it is in the repository. */
		logo?: string;
	}
	export interface ComparisonRow {
		id: string;
		label: string;
		cells: { value: MarkValue; word?: string; note?: string }[];
	}
</script>

<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import Mark from './Mark.svelte';

	interface Props {
		caption: string;
		products: ComparisonProduct[];
		rows: ComparisonRow[];
		/** The column to set apart (the program the page is about), by index. */
		highlight?: number;
		/** Each program's head takes its id, so /compare/#immersed is a real anchor. One table per page. */
		anchors?: boolean;
	}

	let { caption, products, rows, highlight = 0, anchors = true }: Props = $props();
	const id = $props.id();
</script>

<div class="comparison">
	<p class="hint">{m.table_scroll_hint()}</p>
	<!-- A box that scrolls must be reachable by keyboard to be scrolled (WCAG 2.1.1). -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<section class="scroll" aria-labelledby="{id}-caption" tabindex="0">
		<table data-comparison>
			<caption id="{id}-caption" class="visually-hidden">{caption}</caption>
			<thead>
				<tr>
					<th scope="col" class="feature corner">{m.table_feature()}</th>
					{#each products as p, i (p.id)}
						<th scope="col" id={anchors ? p.id : undefined} data-col={p.id} class:own={i === highlight}>
							<span class="head">
								{#if p.mark === 'own'}
									<img class="pmark" src="/icon.svg" alt="" width="28" height="28">
								{:else if p.mark === 'logo' && p.logo}
									<img class="pmark" src={p.logo} alt="" width="28" height="28">
								{:else if p.mark === 'logo'}
									<span class="pmark slot" aria-hidden="true"></span>
								{:else}
									<span class="pmark mono" aria-hidden="true" translate="no">{p.mono}</span>
								{/if}
								<span translate="no">{p.name}</span>
							</span>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each rows as row (row.id)}
					<tr>
						<th scope="row" class="feature">{row.label}</th>
						{#each row.cells as cell, i (i)}
							<td class:own={i === highlight} data-col={products[i]?.id}>
								<Mark value={cell.value} word={cell.word} note={cell.note} />
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</section>
</div>

<style>
	.comparison {
		margin-block: var(--space-4);
	}
	.hint {
		font-size: var(--text-small);
		color: var(--color-text-muted);
		margin-bottom: var(--space-2);
	}
	.scroll {
		overflow: auto;
		max-height: 85svh;
		overscroll-behavior-inline: contain;
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-surface);
	}
	table {
		width: 100%;
		min-width: 47.5rem;
		border-collapse: separate;
		border-spacing: 0;
		font-size: var(--text-small);
	}
	th,
	td {
		padding: var(--space-3) 0.875rem;
		text-align: start;
		vertical-align: top;
		border-bottom: var(--stroke) solid var(--color-border);
	}
	thead th {
		position: sticky;
		top: 0;
		z-index: 2;
		vertical-align: bottom;
		background: var(--color-surface);
		font-weight: var(--weight-strong);
	}
	.feature {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		min-width: 11rem;
		max-width: 15rem;
		background: var(--color-surface);
		font-weight: var(--weight-medium);
		box-shadow: inset calc(-1 * var(--stroke)) 0 0 var(--color-border);
	}
	.corner {
		z-index: 3;
		color: var(--color-text-muted);
		font-weight: var(--weight-medium);
	}
	.own {
		background: color-mix(in srgb, var(--color-accent) 7%, var(--color-surface));
	}
	tbody tr:last-child > * {
		border-bottom: 0;
	}
	/* A program picked by #id in the address. */
	:global([data-comparison] .is-target) {
		box-shadow: inset 0 0 0 2px var(--color-focus);
	}
	.head {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-2);
	}
	.pmark {
		display: inline-grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: 7px;
		font-size: var(--text-xs);
		font-weight: var(--weight-strong);
	}
	.mono {
		background: var(--color-control);
		color: var(--color-text);
	}
	.slot {
		width: 2.75rem;
		border: 1.5px dashed var(--color-control-border);
		color: var(--color-text-muted);
		font-size: var(--text-mark);
		font-weight: var(--weight-medium);
	}

	/* Wide enough for every column: the table belongs to the page, which scrolls. */
	@media (min-width: 64rem) {
		.hint {
			display: none;
		}
		.scroll {
			overflow: visible;
			max-height: none;
		}
		thead th:first-child {
			border-start-start-radius: var(--radius-large);
		}
		thead th:last-child {
			border-start-end-radius: var(--radius-large);
		}
	}
</style>
