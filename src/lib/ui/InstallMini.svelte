<!--
	The install monitor of the hero: a chip per system and that system's full commands
	(a shortened "dnf install prostir" fails without the repository step). The chips need
	the script; without it the commands of the default system show, with the link to the
	install page for the others. The choice is the same one the install page's tabs keep.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { installSystems, defaultSystem } from '#lib/site/data.ts';
	import CodeBlock from './CodeBlock.svelte';
	import ActionLink from './ActionLink.svelte';

	let { more, moreHref }: { more: string; moreHref: string } = $props();
	const systems = installSystems();
	const first = systems.find((s) => s.id === defaultSystem) ?? systems[0];
	const variants = Object.fromEntries(systems.map((s) => [s.id, s.code]));
</script>

<div class="chips" role="group" aria-label={m.install_your_system()} data-needs-js>
	{#each systems as s (s.id)}
		<button type="button" class="chip" data-os-chip={s.id} aria-pressed={s.id === first?.id} translate={s.own ? 'no' : undefined}>{s.name}</button>
	{/each}
</div>
<CodeBlock code={first?.code ?? ''} compact {variants} />
<ActionLink href={moreHref}>{more}</ActionLink>

<style>
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.chip {
		min-height: 2.75rem;
		min-width: 2.75rem;
		padding: 0 var(--space-3);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-small);
		background: var(--color-background);
		color: var(--color-text);
		font: inherit;
		font-size: var(--text-small);
		cursor: pointer;
	}
	.chip[aria-pressed='true'] {
		background: var(--color-accent);
		border-color: var(--color-accent);
		color: var(--color-accent-text);
	}
</style>
