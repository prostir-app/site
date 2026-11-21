<!--
	Which desktops and headsets Prostir supports, from site/data/support.json, the only
	place that names them. A dot shows the level (filled: works or tested; honey: should
	work, not tested; an empty ring: not yet), and the words say the same.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { supportSystems, supportHeadsets, type SupportEntry } from '#lib/site/data.ts';

	const tables: [string, SupportEntry[]][] = [
		[m.support_desktops(), supportSystems()],
		[m.support_headsets(), supportHeadsets()]
	];
</script>

<div class="grid">
	{#each tables as [caption, rows] (caption)}
		<table>
			<caption>{caption}</caption>
			<thead>
				<tr><th scope="col">{m.support_name()}</th><th scope="col">{m.support_state()}</th></tr>
			</thead>
			<tbody>
				{#each rows as r (r.id)}
					<tr>
						<th scope="row" translate="no">{r.name}</th>
						<td>
							<span class="state {r.level}">{r.label}</span>
							{#if r.note}<span class="note">{r.note}</span>{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/each}
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16.25rem), 1fr));
		gap: var(--space-6);
		align-items: start;
		margin-bottom: var(--space-4);
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.97rem;
	}
	caption {
		padding-bottom: var(--space-2);
		text-align: start;
		font-weight: var(--weight-heading);
	}
	th,
	td {
		padding: var(--space-3) var(--space-4) var(--space-3) 0;
		text-align: start;
		vertical-align: top;
		border-bottom: var(--stroke) solid var(--color-border);
	}
	th {
		font-weight: var(--weight-strong);
	}
	.state {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		font-weight: var(--weight-medium);
	}
	.state::before {
		content: '';
		flex: none;
		width: 0.5625rem;
		height: 0.5625rem;
		border-radius: 50%;
	}
	.ok::before {
		background: var(--color-ok);
	}
	.maybe::before {
		background: var(--color-seam);
	}
	.later::before {
		border: 1.5px solid var(--color-control-border);
	}
	.note {
		display: block;
		margin-top: 2px;
		font-size: var(--text-xs);
		color: var(--color-text-muted);
	}
</style>
