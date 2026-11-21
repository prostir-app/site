<!--
	"What is next": the systems and headsets from site/data/support.json that are not
	there yet, with their state; no dates. An item leaves the list when it ships.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { planned } from '#lib/site/data.ts';

	const items = [
		...planned().map((x) => [x.name, x.label, x.own] as const),
		[m.plan_multi(), m.plan_state_planned(), false] as const
	];
</script>

<ul class="plans">
	{#each items as [name, state, own] (name)}
		<li><span translate={own ? 'no' : undefined}>{name}</span><span class="state">{state}</span></li>
	{/each}
</ul>

<style>
	.plans {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		padding: 0.625rem 0;
		border-bottom: var(--stroke) solid var(--color-border);
	}
	.state {
		color: var(--color-text-muted);
		font-size: var(--text-small);
		text-align: end;
	}
</style>
