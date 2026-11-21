<!-- The bottom of every page: theme choice, licence, trademarks, source. -->
<script lang="ts">
	import ThemeSwitcher from './ThemeSwitcher.svelte';

	interface Props {
		licence?: string;
		trademarks?: string;
		sourceLabel?: string;
	}

	let {
		licence = 'Prostir is free software under the GNU GPL 3.0 or later.',
		trademarks = 'Names of other products belong to their owners. Prostir is not affiliated with them.',
		sourceLabel = 'Source code on GitHub'
	}: Props = $props();
</script>

<footer class="footer">
	<div class="inner">
		<ThemeSwitcher />
		<div class="text">
			<p><a href="https://github.com/OlexiyOdarchuk/prostir">{sourceLabel}</a></p>
			<p>{licence}</p>
			<p>{trademarks}</p>
		</div>
	</div>
</footer>

<style>
	.footer {
		border-block-start: var(--stroke) solid var(--color-border);
		background: var(--color-surface);
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
	.inner {
		display: grid;
		gap: var(--space-l);
		max-width: var(--width-page);
		margin-inline: auto;
		padding: var(--space-xl) var(--width-gutter);
	}
	.text p {
		margin-block: 0 var(--space-2xs);
	}
	a {
		display: inline-block;
		padding-block: var(--space-2xs);
	}
</style>
