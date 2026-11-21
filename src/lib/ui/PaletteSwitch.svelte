<!--
	The palette: Prostir (the app's blue tint) or Neutral (grey), as in the settings window.
	Needs the script, so it stays hidden without it; the page then uses Prostir.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';

	const options = [
		['ink', m.palette_ink()],
		['graphite', m.palette_graphite()]
	];
</script>

<fieldset class="switch" data-palette-choice data-needs-js>
	<legend>{m.palette_label()}</legend>
	<div class="options">
		{#each options as [value, label] (value)}
			<label>
				<input type="radio" name="palette" {value}>
				<span>{label}</span>
			</label>
		{/each}
	</div>
</fieldset>

<style>
	.switch {
		border: 0;
		margin: 0;
		padding: 0;
		min-width: 0;
	}
	legend {
		padding: 0;
		margin-bottom: var(--space-1);
		font-size: var(--text-xs);
		color: var(--color-text-muted);
	}
	.options {
		display: inline-flex;
		border: var(--stroke) solid var(--color-control-border);
		border-radius: var(--radius);
		overflow: hidden;
	}
	label {
		position: relative;
		display: inline-flex;
	}
	input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	span {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		padding-inline: var(--space-3);
		background: var(--color-surface);
		color: var(--color-text);
		transition: background-color var(--motion-hover);
	}
	label:hover span {
		background: var(--color-control-hover);
	}
	input:checked + span {
		background: var(--color-accent);
		color: var(--color-accent-text);
	}
	input:focus-visible + span {
		outline: var(--focus-width) solid var(--color-focus);
		outline-offset: calc(-1 * var(--focus-width) - 2px);
		box-shadow: inset 0 0 0 calc(var(--focus-width) + 2px) var(--color-surface);
	}
</style>
