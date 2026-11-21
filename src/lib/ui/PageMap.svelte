<!--
	"Site map": every page and the main places on them, in one dialog (opened from the
	phone's bottom bar and the footer). Pages that are planned but not written are listed
	as such, never as links. Closes with Escape, the Close button or a press outside.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { TREE, PLANNED, REPO } from '#lib/site/nav.ts';
	import { href } from '#lib/site/href.ts';
	import type { InstallSystem } from '#lib/site/data.ts';
	import Icon from './Icon.svelte';

	interface Props {
		/** The systems of the install page, for direct links to their tab. */
		systems: readonly InstallSystem[];
		/** Programs of the comparison (without Prostir), for their own pages. */
		compared: readonly { id: string; name: string }[];
	}

	let { systems, compared }: Props = $props();
</script>

{#snippet soon(label: string)}
	<li><span class="soon">{label}</span> <span class="tag">({m.not_written()})</span></li>
{/snippet}

<dialog class="map" id="pagemap" aria-labelledby="pagemap-title" data-pagefind-ignore>
	<div class="head">
		<h2 id="pagemap-title">{m.nav_all()}</h2>
		<button type="button" class="close" data-close><Icon name="close" size="s" /><span>{m.close()}</span></button>
	</div>
	<div class="grid">
		<section>
			<h3 translate="no">Prostir</h3>
			<ul>
				<li><a href={href('/')}>{m.home()}</a></li>
				<li><a href={href('/#what')}>{m.home_features()}</a></li>
				<li><a href={href('/#plans')}>{m.plans_title()}</a></li>
				<li><a href="https://prostir.ishawyha.dev/privacy.html">{m.privacy_policy()}</a></li>
			</ul>
		</section>
		<section>
			<h3>{m.nav_install()}</h3>
			<ul>
				<li><a href={href('/install/')}>{m.install_page()}</a></li>
				{#each systems as s (s.id)}<li><a href={href(`/install/#${s.id}`)} translate={s.own ? 'no' : undefined}>{s.name}</a></li>{/each}
				<li><a href={href('/install/#headset')}>{m.install_headset()}</a></li>
			</ul>
		</section>
		{#each TREE as group (group.section)}
			<section>
				<h3>{group.label()}</h3>
				<ul>
					{#each group.items as item, i (i)}
						{#if item.path}<li><a href={href(item.path)}>{item.label()}</a></li>{:else}{@render soon(item.label())}{/if}
					{/each}
				</ul>
			</section>
		{/each}
		<section>
			<h3>{m.nav_compare()}</h3>
			<ul>
				<li><a href={href('/compare/')}>{m.compare_full()}</a></li>
				{#each compared as p (p.id)}{@render soon(m.compare_vs({ name: p.name }))}{/each}
			</ul>
		</section>
		<section>
			<h3>{m.nav_help()}</h3>
			<ul>
				<li><a href={href('/help/')}>{m.help_all()}</a></li>
			</ul>
		</section>
		<section>
			<h3>{m.map_more()}</h3>
			<ul>
				{#each PLANNED as label, i (i)}{@render soon(label())}{/each}
				<li><a href={REPO} translate="no">GitHub</a></li>
			</ul>
		</section>
	</div>
</dialog>

<style>
	.map {
		width: min(57.5rem, calc(100vw - 1.5rem));
		max-height: calc(100dvh - 1.5rem);
		padding: 0;
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-surface);
		color: var(--color-text);
	}
	.map::backdrop {
		background: var(--color-backdrop);
	}
	.head {
		position: sticky;
		top: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: 0.875rem var(--space-5);
		border-bottom: var(--stroke) solid var(--color-border);
		background: var(--color-surface);
	}
	h2 {
		margin: 0;
		font-size: var(--text-title);
	}
	.close {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 2.75rem;
		padding: 0 var(--space-4);
		border: 0;
		border-radius: var(--radius);
		background: var(--color-control);
		color: var(--color-text);
		font: inherit;
		font-weight: var(--weight-strong);
		cursor: pointer;
	}
	.close:hover {
		background: var(--color-control-hover);
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(11.25rem, 1fr));
		gap: var(--space-2) var(--space-6);
		padding: var(--space-4) var(--space-5) var(--space-5);
	}
	h3 {
		margin: var(--space-3) 0 0.375rem;
		font-size: var(--text-small);
		color: var(--color-text-muted);
		font-weight: var(--weight-strong);
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 0.375rem;
		min-height: 2.5rem;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-height: 2.5rem;
	}
	.soon,
	.tag {
		color: var(--color-text-muted);
	}
	.tag {
		font-size: var(--text-xs);
	}
</style>
