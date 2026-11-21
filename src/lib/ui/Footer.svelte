<!--
	The bottom of every page: the sections (where the phone's "All" leads without the
	script), licence, the few links that belong everywhere, the trademark line and the
	palette.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { REPO, SECTIONS } from '#lib/site/nav.ts';
	import { href } from '#lib/site/href.ts';
	import Icon from './Icon.svelte';
	import PaletteSwitch from './PaletteSwitch.svelte';
</script>

<footer class="footer" data-pagefind-ignore>
	<div class="inner">
		<div class="text">
			<nav id="sections" aria-label={m.nav_all()}>
				<ul class="links">
					{#each SECTIONS as s (s.key)}<li><a href={href(s.path)}>{s.label()}</a></li>{/each}
				</ul>
			</nav>
			<p>{m.footer_licence()}</p>
			<ul class="links">
				<li><a href="https://prostir.ishawyha.dev/privacy.html">{m.privacy_policy()}</a></li>
				<li><a href={href('/#plans')}>{m.plans_title()}</a></li>
				<li><button type="button" class="linkish" data-open-map data-needs-js>{m.nav_all()}</button></li>
				<li><a class="ext" href={REPO}>{m.github()}<Icon name="external" size="s" /><span class="visually-hidden"> ({m.link_external()})</span></a></li>
				<li><a class="ext" href="{REPO}/issues/new">{m.report_problem()}<Icon name="external" size="s" /><span class="visually-hidden"> ({m.link_external()})</span></a></li>
			</ul>
			<p class="small">{m.footer_trademarks()}</p>
		</div>
		<PaletteSwitch />
	</div>
</footer>

<style>
	.footer {
		border-top: var(--stroke) solid var(--color-border);
		padding: var(--space-6) var(--space-5);
		font-size: var(--text-small);
	}
	.inner {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--space-5) var(--space-7);
		max-width: var(--width-page);
		margin: 0 auto;
	}
	.text {
		max-width: var(--width-measure);
	}
	.text p {
		margin: var(--space-1) 0;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.125rem;
		margin: var(--space-1) 0 var(--space-2);
		padding: 0;
		list-style: none;
	}
	.links a,
	.linkish {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-height: 2.75rem;
	}
	.linkish {
		padding: 0;
		border: 0;
		background: none;
		color: var(--color-accent-ink);
		font: inherit;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 42%, transparent);
		text-underline-offset: 0.26em;
		cursor: pointer;
	}
	.linkish:hover {
		text-decoration-color: currentColor;
		text-decoration-thickness: 2px;
	}
	.small {
		color: var(--color-text-muted);
		font-size: var(--text-xs);
	}
</style>
