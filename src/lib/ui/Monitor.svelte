<!--
	One monitor of the hero scene: a frame bar with its name and size (the handle to move
	it), and a live piece of the site inside. place puts it on the arc: 0 in front,
	negative to the left. On a phone a big label covers it until it is tapped.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon, { type IconName } from './Icon.svelte';

	interface Props {
		id: string;
		/** The place on the arc: 0 in front, negative to the left. */
		place: number;
		title: string;
		/** The label on a phone. */
		short: string;
		icon: IconName;
		/** The monitor's name and size, as in the headset: "Prostir-2", "2560 × 1440". */
		name: string;
		size: string;
		/** The main action's monitor, filled with the accent on a phone. */
		primary?: boolean;
		portrait?: boolean;
		/** A picture fills it edge to edge. */
		photo?: boolean;
		children: Snippet;
	}

	let { id, place, title, short, icon, name, size, primary = false, portrait = false, photo = false, children }: Props = $props();
</script>

<div class="mon" class:primary class:portrait class:photo data-mon={id} data-place={place} role="group" aria-labelledby="{id}-title">
	<div class="bar" data-grip>
		<span class="name" id="{id}-title">{title}</span><span class="size" translate="no">{name}, {size}</span>
	</div>
	<button type="button" class="face" data-face data-needs-js aria-describedby="scene-hint">
		<Icon name={icon} size="l" /><span>{short}</span>
	</button>
	<div class="body" data-body>{@render children()}</div>
</div>

<style>
	.mon {
		position: absolute;
		left: 0;
		top: 0;
		width: var(--w, 27.5rem);
		transform: translate(-50%, -100%) rotateY(var(--th, 0deg)) translateZ(calc(-1 * var(--r, 1100px))) translateY(var(--y, 0px));
		transform-origin: 50% 100%;
		/* each monitor lays itself out alone: moving one does not lay out the page again */
		contain: layout style;
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius-small);
		background: var(--color-surface);
		color: var(--color-text);
		/* moves are instant: see .just-stuck */
		transition: opacity 0.2s;
	}
	/* The whole monitor is the handle (scene.js): a grab cursor, and on hover its frame
	   darkens, and while it is moved it has an accent edge. Its own controls keep
	   their usual cursor and never start a drag. */
	:global(html.js) :global(.scene:not(.is-compact):not(.is-flat)) .mon {
		cursor: grab;
	}
	:global(html.js) :global(.scene:not(.is-compact):not(.is-flat)) .mon:hover {
		/* no shadow: on a turned monitor a shadow can leave trails in some browsers */
		border-color: var(--color-control-border);
		outline: var(--stroke) solid var(--color-control-border);
	}
	.mon :global(:is(a, button, input, select, label, video, [role='tab'])) {
		cursor: pointer;
	}
	/* code does not scroll inside a monitor (Copy takes the whole of it): a scrolling block
	   on a turned monitor is a layer of its own, whose edges can show as stray lines */
	.mon :global(pre) {
		overflow: clip;
		cursor: auto;
	}
	.portrait {
		width: calc(var(--w, 27.5rem) * 0.62);
	}
	:global(.is-drag).mon {
		cursor: grabbing;
		transition: none;
		outline: 2px solid var(--color-accent);
	}
	.bar {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 2.75rem;
		padding: 0 var(--space-3);
		border-bottom: var(--stroke) solid var(--color-border);
		font-size: var(--text-xs);
	}
	.name {
		font-weight: var(--weight-label);
	}
	.size {
		margin-inline-start: auto;
		color: var(--color-text-muted);
		font-size: var(--text-xs);
		white-space: nowrap;
	}
	.body {
		padding: var(--space-3) var(--space-4) var(--space-4);
		font-size: var(--text-small);
		line-height: var(--line-tight);
	}
	.photo .body {
		padding: 0 0 var(--space-3);
	}
	.face {
		display: none;
	}
	:global(.is-dim).mon {
		opacity: 0.28;
	}
	/* The magnet seam: the edge a monitor sticks to lights up in honey. */
	.mon::before,
	.mon::after {
		content: '';
		position: absolute;
		top: -1px;
		bottom: -1px;
		width: 4px;
		background: var(--color-seam);
		visibility: hidden;
		pointer-events: none;
	}
	.mon::before {
		left: -3px;
	}
	.mon::after {
		right: -3px;
	}
	:global(.seam-l).mon::before,
	:global(.seam-r).mon::after {
		visibility: visible;
	}
	:global(.just-stuck).mon {
		transition:
			transform 0.22s ease-out,
			opacity 0.2s;
		animation: stuck 0.32s ease-out;
	}
	@keyframes stuck {
		from,
		to {
			outline: 3px solid transparent;
		}
		40% {
			outline: 3px solid var(--color-seam);
		}
	}
	/* Phone: a big label until the monitor is brought close. */
	:global(.is-compact) .mon:not(:global(.is-focus)) .face {
		position: absolute;
		inset: 0;
		z-index: 2;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.875rem;
		padding: 1.25rem;
		border: 0;
		border-radius: inherit;
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
		font-size: var(--text-face);
		font-weight: var(--weight-heading);
		line-height: 1.1;
		text-align: center;
		cursor: pointer;
		touch-action: none;
	}
	:global(.is-compact) .mon:not(:global(.is-focus)) .face :global(.icon) {
		width: 5.25rem;
		height: 5.25rem;
		color: var(--color-accent-ink);
	}
	:global(.is-compact) .primary:not(:global(.is-focus)) .face {
		background: var(--color-accent);
		color: var(--color-accent-text);
	}
	:global(.is-compact) .primary:not(:global(.is-focus)) .face :global(.icon) {
		color: var(--color-accent-text);
	}
	:global(.is-compact) .mon:not(:global(.is-focus)) .face:focus-visible {
		outline: 8px solid var(--color-focus);
		outline-offset: 6px;
	}
	/* Without the script or with reduced motion: a card in the grid, in the order they stand. */
	:global(html:not(.js)) .mon,
	:global(.is-flat) .mon {
		position: relative;
		width: auto;
		transform: none;
	}
</style>
