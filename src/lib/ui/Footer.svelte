<!-- The bottom of every page: theme choice, licence, trademarks, source. -->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import ThemeSwitcher from './ThemeSwitcher.svelte';
</script>

<footer class="footer">
	<div class="inner">
		<ThemeSwitcher />
		<div class="text">
			<p><a href="https://github.com/OlexiyOdarchuk/prostir">{m.footer_source()}</a></p>
			<p>{m.footer_licence()}</p>
			<p>{m.footer_trademarks()}</p>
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
