<!--
	The theme: each press goes As in the system, Light, Dark, and the label says which is
	on. Needs the script, so it is hidden without it (the page then follows the system).
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import Icon from './Icon.svelte';
</script>

<button
	type="button"
	class="toggle"
	data-theme-toggle
	data-needs-js
	aria-label="{m.theme_label()}: {m.theme_system()}"
	data-label={m.theme_label()}
	data-system={m.theme_system()}
	data-light={m.theme_light()}
	data-dark={m.theme_dark()}
>
	<Icon name="theme" />
</button>

<style>
	.toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		border: 0;
		border-radius: var(--radius);
		background: transparent;
		color: var(--color-text);
		cursor: pointer;
	}
	.toggle:hover {
		background: var(--color-control);
	}
</style>
