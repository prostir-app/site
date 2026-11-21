<!--
	The home page's first screen: you stand among monitors as in the headset, under the
	app's sky (sunset by day, aurora at night; WebGL, loaded when the browser is idle).
	The words and the main action sit on a panel in front; the monitors stand on an arc
	below. Monitors move by their frame (or the arrow keys) and stick to a neighbour edge
	to edge, as in Prostir; dragging empty space looks around. On a phone they are small
	with big labels, and a tap brings one close.
	Without the script, and with reduced motion, the monitors are a plain grid of cards.
	scene.js drives it; this component only lays it out.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import Icon from './Icon.svelte';
	import skyUrl from './sky.js?url';

	interface Props {
		heading: string;
		lead: string;
		/** One quiet line under the actions: price, licence, version. */
		facts?: string;
		/** The main action and the second one (Button main, Button ghost). */
		actions: Snippet;
		/** The monitors (Monitor). */
		children: Snippet;
		/** Short names of the monitors at the far left and right, for the turn buttons. */
		left: string;
		right: string;
		/** Says which two monitors wait at the sides. */
		sidesHint: string;
	}

	let { heading, lead, facts, actions, children, left, right, sidesHint }: Props = $props();
</script>

<section class="hero" aria-labelledby="hero-title">
	<div class="scene" data-scene data-sky={skyUrl}>
		<div class="panel" data-panel>
			<h1 id="hero-title">{heading}</h1>
			<p class="lead">{lead}</p>
			<div class="actions">{@render actions()}</div>
			{#if facts}<p class="facts">{facts}</p>{/if}
		</div>
		<section class="view" aria-label={m.scene_label()} data-pagefind-ignore>
			<div class="world" data-world>{@render children()}</div>
		</section>
		<div class="foot" data-foot data-needs-js data-pagefind-ignore>
			<p class="hint" id="scene-hint">
				<span class="wide">{sidesHint} {m.scene_hint_drag()} <span>{m.scene_hint_keys()}</span></span>
				<span class="tap">{m.scene_hint_tap()}</span>
			</p>
			<div class="controls">
				<button type="button" class="vbtn" data-turn-to="-2"><Icon name="turn" flip /><span>{left}</span></button>
				<button type="button" class="vbtn" data-turn-to="0">{m.scene_front()}</button>
				<button type="button" class="vbtn" data-turn-to="2"><span>{right}</span><Icon name="turn" /></button>
				<button type="button" class="vbtn back" data-back hidden>{m.scene_back()}</button>
				<button type="button" class="vbtn quiet" data-reset>{m.scene_reset()}</button>
			</div>
		</div>
		<p class="visually-hidden" role="status" data-live data-moved={m.scene_moved()} data-stuck={m.scene_stuck()}></p>
	</div>
</section>

<style>
	.scene {
		position: relative;
		overflow: hidden;
		contain: layout paint;
		user-select: none;
		touch-action: pan-y;
		background: linear-gradient(
			to bottom,
			var(--color-sky-top) 0%,
			var(--color-sky-low) var(--oy-pct, 70%),
			var(--color-floor) calc(var(--oy-pct, 70%) + 0.2%),
			var(--color-floor) 100%
		);
	}
	.scene :global(canvas) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
	}
	:global(html.js) .scene:not(:global(.is-flat)) {
		height: var(--scene-h, 45rem);
	}
	.panel {
		position: relative;
		z-index: 6;
		width: min(43.75rem, calc(100% - 2rem));
		margin: var(--space-5) max(var(--space-4), calc(50% - 40rem)) 0;
		padding: var(--space-5) var(--space-6);
		border: var(--stroke) solid var(--color-border);
		border-radius: 20px;
		background: var(--color-surface);
		color: var(--color-text);
		/* the one lifted thing on the page: the words in front of the scene */
		box-shadow: 0 16px 40px var(--color-panel-shadow);
		user-select: text;
	}
	h1 {
		font-size: var(--text-hero);
		margin-bottom: var(--space-3);
	}
	.lead {
		max-width: 62ch;
		margin-bottom: var(--space-5);
		font-size: 1.04rem;
		color: var(--color-text-muted);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}
	.facts {
		margin: var(--space-4) 0 0;
		font-size: 0.9rem;
		color: var(--color-text-muted);
	}
	.view {
		position: absolute;
		inset: 0;
		perspective: var(--p, 1000px);
		perspective-origin: 50% var(--oy, 500px);
	}
	.world {
		position: absolute;
		left: 50%;
		top: var(--oy, 500px);
		width: 0;
		height: 0;
		transform-style: preserve-3d;
		transform: translateZ(var(--p, 1000px)) rotateY(var(--yaw, 0deg));
	}
	.foot {
		position: absolute;
		z-index: 6;
		inset-inline: max(var(--space-4), calc(50% - 40rem));
		bottom: var(--space-4);
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--space-3);
	}
	.hint {
		max-width: 29.5rem;
		margin: 0;
		padding: var(--space-2) var(--space-3);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
		color: var(--color-text-muted);
		font-size: 0.85rem;
		line-height: 1.45;
	}
	.tap {
		display: none;
	}
	:global(.is-compact) .hint .wide {
		display: none;
	}
	:global(.is-compact) .hint .tap {
		display: inline;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		padding: var(--space-1);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-large);
		background: var(--color-surface);
	}
	.vbtn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.375rem;
		min-width: 2.75rem;
		min-height: 2.75rem;
		padding: 0 var(--space-3);
		border: 0;
		border-radius: var(--radius);
		background: transparent;
		color: var(--color-text);
		font: inherit;
		font-size: 0.9rem;
		font-weight: 560;
		cursor: pointer;
	}
	.vbtn:hover {
		background: var(--color-control);
	}
	.back {
		background: var(--color-accent);
		color: var(--color-accent-text);
	}
	.back:hover {
		background: var(--color-accent-hover);
	}
	.vbtn[hidden] {
		display: none;
	}
	:global(.has-focus) [data-turn-to],
	:global(.has-focus) .hint {
		display: none;
	}
	:global(.has-focus) .controls {
		justify-content: center;
	}

	/* Without the script or with reduced motion: the monitors as a plain grid of cards. */
	:global(html:not(.js)) .view,
	:global(.is-flat) .view {
		position: static;
		perspective: none;
	}
	:global(html:not(.js)) .world,
	:global(.is-flat) .world {
		position: static;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr));
		gap: var(--space-4);
		width: auto;
		height: auto;
		max-width: 80rem;
		margin: var(--space-5) auto 0;
		padding: 0 var(--space-4) var(--space-6);
		transform: none;
	}
	:global(.is-flat) .foot {
		display: none;
	}

	@media (max-width: 47.4375rem) {
		.panel {
			width: auto;
			margin: 0;
			padding: var(--space-5) var(--space-4) var(--space-4);
			border: 0;
			border-bottom: var(--stroke) solid var(--color-border);
			border-radius: 0;
			box-shadow: none;
		}
		h1 {
			font-size: 1.6rem;
		}
		.lead {
			margin-bottom: var(--space-4);
			font-size: 0.97rem;
		}
		/* one action on a phone: the second one and the facts are further down */
		.actions :global(.ghost),
		.facts {
			display: none;
		}
		.foot {
			inset-inline: var(--space-3);
			bottom: var(--space-3);
			flex-direction: column;
			align-items: stretch;
			gap: var(--space-2);
		}
		.hint {
			max-width: none;
			padding: 0.375rem var(--space-3);
			font-size: 0.78rem;
		}
		.controls {
			justify-content: space-between;
		}
		.vbtn {
			padding: 0 var(--space-2);
			font-size: 0.85rem;
		}
		.quiet {
			display: none;
		}
	}
</style>
