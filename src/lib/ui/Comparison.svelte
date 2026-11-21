<!--
	The comparison from site/data/compare.json: a draft notice while the cells are not
	checked, the legend, the table and the line under it. top: only the main rows.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { compareDraft, compareProducts, compareRows } from '#lib/site/data.ts';
	import Callout from './Callout.svelte';
	import Legend from './Legend.svelte';
	import ComparisonTable from './ComparisonTable.svelte';
	import ComparisonFoot from './ComparisonFoot.svelte';

	let { top = false }: { top?: boolean } = $props();
	const rows = $derived(compareRows(top));
</script>

{#if compareDraft}
	<Callout kind="draft"><p>{m.compare_draft()}</p></Callout>
{/if}
<Legend withFill={rows.some((r) => r.cells.some((c) => c.value === 'fill'))} />
<ComparisonTable caption={m.compare_caption()} products={compareProducts()} {rows} />
<ComparisonFoot checked={m.compare_check_date()} page="/compare/" />
