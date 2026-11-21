<!--
	Which desktops and headsets Prostir supports, from site/data/support.json, the only
	place that names them. Headsets go by family (their system and OpenXR runtime), each
	with one state and the models someone has confirmed, folded under it; a link asks for
	a report on any other model. A dot shows the level (filled: works or tested; honey:
	should work or a test build; an empty ring: not yet), and the words say the same.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { supportSystems, headsetFamilies, unsupportedHeadsets, list } from '#lib/site/data.ts';
	import { REPO } from '#lib/site/nav.ts';
	import Icon from './Icon.svelte';

	const systems = supportSystems();
	const families = headsetFamilies();
	const report = `${REPO}/issues/new?template=headset-report.yml`;
</script>

<div class="grid">
	<table>
		<caption>{m.support_desktops()}</caption>
		<thead>
			<tr><th scope="col">{m.support_name()}</th><th scope="col">{m.support_state()}</th></tr>
		</thead>
		<tbody>
			{#each systems as r (r.id)}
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

	<div>
		<table>
			<caption>{m.support_headsets()}</caption>
			<thead>
				<tr><th scope="col">{m.support_family()}</th><th scope="col">{m.support_state()}</th></tr>
			</thead>
			<tbody>
				{#each families as f (f.id)}
					<tr>
						<th scope="row">
							<span translate={f.own ? 'no' : undefined}>{f.name}</span>
							{#if f.platform || f.models.length}
								<span class="note" translate="no">{[f.platform, list(f.models)].filter(Boolean).join(': ')}</span>
							{/if}
						</th>
						<td>
							<span class="state {f.level}">{f.label}</span>
							{#if f.note}<span class="note">{f.note}</span>{/if}
							{#if f.tested.length}
								<details class="tested">
									<summary>{m.support_tested({ count: f.tested.length })}</summary>
									<p translate="no">{list(f.tested)}</p>
								</details>
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
		<p class="foot">{m.support_unsupported({ names: list(unsupportedHeadsets()) })}</p>
		<p class="foot">
			<a class="ext" href={report}>{m.support_report()}<Icon name="external" size="s" /><span class="visually-hidden"> ({m.link_external()})</span></a>
		</p>
	</div>
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		gap: var(--space-6);
		align-items: start;
		margin-bottom: var(--space-4);
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--text-body);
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
		align-items: baseline;
		gap: 0.375rem;
		font-weight: var(--weight-medium);
	}
	.state::before {
		content: '';
		flex: none;
		width: 0.5625rem;
		height: 0.5625rem;
		border-radius: 50%;
		/* on the first line when the words wrap */
		transform: translateY(-0.0625rem);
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
		font-weight: var(--weight-body);
		color: var(--color-text-muted);
	}
	.tested {
		margin-top: var(--space-1);
		font-size: var(--text-xs);
	}
	.tested summary {
		display: inline-flex;
		align-items: center;
		min-height: 1.5rem;
		color: var(--color-accent-ink);
		cursor: pointer;
	}
	.tested p {
		margin: var(--space-1) 0 0;
		color: var(--color-text-muted);
	}
	.foot {
		margin: var(--space-3) 0 0;
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
	.ext {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: 2.75rem;
	}
</style>
