<!--
	Theme and palette. Needs the script, so it stays hidden without it; the page then
	follows the system's light or dark setting with the default palette.
-->
<script lang="ts">
	interface Props {
		themeLabel?: string;
		themes?: { system: string; light: string; dark: string };
		paletteLabel?: string;
		palettes?: { ink: string; graphite: string };
	}

	let {
		themeLabel = 'Theme',
		themes = { system: 'System', light: 'Light', dark: 'Dark' },
		paletteLabel = 'Colours',
		palettes = { ink: 'Prostir', graphite: 'Neutral' }
	}: Props = $props();

	const groups = $derived([
		{ name: 'theme', legend: themeLabel, options: Object.entries(themes) },
		{ name: 'palette', legend: paletteLabel, options: Object.entries(palettes) }
	]);
</script>

<div class="switcher" data-theme-choice hidden>
	{#each groups as group (group.name)}
		<fieldset>
			<legend>{group.legend}</legend>
			<div class="options">
				{#each group.options as [value, label] (value)}
					<label>
						<input type="radio" name={group.name} {value}>
						<span>{label}</span>
					</label>
				{/each}
			</div>
		</fieldset>
	{/each}
</div>

<style>
	.switcher {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-m) var(--space-xl);
	}
	.switcher[hidden] {
		display: none;
	}
	fieldset {
		border: 0;
		margin: 0;
		padding: 0;
		min-width: 0;
	}
	legend {
		padding: 0;
		margin-block-end: var(--space-2xs);
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
	.options {
		display: inline-flex;
		flex-wrap: wrap;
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
		min-height: 2.5rem;
		padding-inline: var(--space-s);
		font-size: var(--text-small);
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
