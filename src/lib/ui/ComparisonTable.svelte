<!--
	Features in rows, programs in columns, rows in groups. On a wide screen the table
	is part of the page and its header row stays at the top while the page scrolls.
	On a narrow one it scrolls inside its own box, sideways and down, and both the
	header row and the feature column stay in place.
-->
<script lang="ts" module>
	import type { MarkValue } from './Mark.svelte';

	export interface ComparisonCell {
		value: MarkValue;
		word?: string;
		note?: string;
	}
	export interface ComparisonGroup {
		label: string;
		rows: { label: string; cells: ComparisonCell[] }[];
	}
</script>

<script lang="ts">
	import Mark from './Mark.svelte';

	interface Props {
		caption: string;
		products: string[];
		groups: ComparisonGroup[];
		/** The column to set apart (the program the page is about), by index. */
		highlight?: number;
		featureLabel?: string;
		scrollHint?: string;
	}

	let {
		caption,
		products,
		groups,
		highlight,
		featureLabel = 'Feature',
		scrollHint = 'On a narrow screen, scroll the table sideways to see every program.'
	}: Props = $props();

	const id = $props.id();
</script>

<div class="comparison">
	<p class="hint">{scrollHint}</p>
	<!-- A box that scrolls must be reachable by keyboard to be scrolled (WCAG 2.1.1). -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" role="region" aria-labelledby="{id}-caption" tabindex="0">
		<table>
			<caption id="{id}-caption">{caption}</caption>
			<thead>
				<tr>
					<th scope="col" class="feature">{featureLabel}</th>
					{#each products as product, i (product)}
						<th scope="col" class:own={i === highlight}>{product}</th>
					{/each}
				</tr>
			</thead>
			{#each groups as group (group.label)}
				<tbody>
					<tr class="group">
						<th scope="rowgroup" colspan={products.length + 1}><span>{group.label}</span></th>
					</tr>
					{#each group.rows as row (row.label)}
						<tr>
							<th scope="row" class="feature">{row.label}</th>
							{#each row.cells as cell, i (i)}
								<td class:own={i === highlight}><Mark value={cell.value} word={cell.word} note={cell.note} /></td>
							{/each}
						</tr>
					{/each}
				</tbody>
			{/each}
		</table>
	</div>
</div>

<style>
	.comparison {
		margin-block: var(--space-l);
	}
	.hint {
		font-size: var(--text-small);
		color: var(--color-text-muted);
		margin-block-end: var(--space-xs);
	}
	.scroll {
		overflow: auto;
		max-height: 85svh;
		overscroll-behavior-inline: contain;
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-surface);
	}
	.scroll:focus-visible {
		outline-offset: 2px;
	}
	table {
		width: 100%;
		min-width: 40rem;
		border-collapse: separate;
		border-spacing: 0;
		font-size: var(--text-small);
	}
	caption {
		position: sticky;
		inset-inline-start: 0;
		padding: var(--space-s) var(--space-m) var(--space-xs);
		text-align: start;
		font-weight: 600;
		font-size: var(--text-body);
	}
	th,
	td {
		padding: var(--space-xs) var(--space-s);
		text-align: start;
		vertical-align: top;
		border-block-end: var(--stroke) solid var(--color-border);
	}
	thead th {
		position: sticky;
		inset-block-start: 0;
		z-index: 2;
		background: var(--color-surface);
		font-weight: 600;
		white-space: nowrap;
		border-block-end: 2px solid var(--color-control-border);
	}
	.feature {
		position: sticky;
		inset-inline-start: 0;
		z-index: 1;
		width: 9rem;
		min-width: 9rem;
		background: var(--color-surface);
		font-weight: 500;
		box-shadow: inset calc(-1 * var(--stroke)) 0 0 var(--color-border);
	}
	thead .feature {
		z-index: 3;
	}
	.own {
		background: color-mix(in srgb, var(--color-accent) 7%, var(--color-surface));
	}
	.group th {
		padding-block: var(--space-2xs);
		background: var(--color-well);
		color: var(--color-text-muted);
		font-weight: 600;
		letter-spacing: 0.02em;
	}
	.group span {
		position: sticky;
		inset-inline-start: var(--space-s);
	}
	tbody tr:last-child > * {
		border-block-end: 0;
	}
	tbody:not(:last-child) tr:last-child > * {
		border-block-end: var(--stroke) solid var(--color-border);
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
		table {
			font-size: var(--text-body);
		}
		.feature {
			width: 14rem;
		}
		thead th:first-child {
			border-start-start-radius: var(--radius-large);
		}
		thead th:last-child {
			border-start-end-radius: var(--radius-large);
		}
	}
</style>
