<!--
	What Prostir does: an icon of the site's set, a title and two lines each, in three
	columns (two, then one on narrower screens). Not cards: a list read in rows. A
	version tag marks what the next version brings, a real status, read out in full.
-->
<script lang="ts" module>
	import type { IconName } from './Icon.svelte';

	export interface Feature {
		icon: IconName;
		title: string;
		text: string;
		/** The version it comes in, when it is not out yet. */
		version?: string;
	}
</script>

<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import Icon from './Icon.svelte';

	let { items }: { items: readonly Feature[] } = $props();
</script>

<ul class="features">
	{#each items as f (f.title)}
		<li>
			<span class="icon"><Icon name={f.icon} size="l" /></span>
			<div>
				<h3>
					{f.title}
					{#if f.version}<span class="tag"><span aria-hidden="true">{f.version}</span><span class="visually-hidden">, {m.coming_in({ version: f.version })}</span></span>{/if}
				</h3>
				<p>{f.text}</p>
			</div>
		</li>
	{/each}
</ul>

<style>
	.features {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-6);
		margin: 0 0 var(--space-7);
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		grid-template-columns: 2rem minmax(0, 1fr);
		gap: var(--space-4);
		align-items: start;
	}
	.icon {
		color: var(--color-accent-ink);
	}
	h3 {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		margin-bottom: var(--space-2);
		font-size: var(--text-h3);
	}
	p {
		color: var(--color-text-muted);
		font-size: var(--text-body);
		line-height: 1.55;
	}
	.tag {
		display: inline-flex;
		align-items: center;
		min-height: 1.375rem;
		padding: 0 7px;
		border: var(--stroke) solid var(--color-control-border);
		border-radius: var(--radius-small);
		color: var(--color-text-muted);
		font-size: var(--text-xs);
		font-weight: var(--weight-strong);
	}
	@media (max-width: 59.9375rem) {
		.features {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 47.4375rem) {
		.features {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-5);
		}
	}
</style>
