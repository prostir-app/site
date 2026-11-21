<!--
	Under a comparison table: when it was checked, how to report a mistake (an issue on
	GitHub with the page in its title), and the trademark line (names and logos belong to
	their owners, used only to name the products; Prostir is not affiliated with them).
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		/** "November 2026", or a visible placeholder while the cells are unchecked. */
		checked: string;
		/** The page, for the issue title. */
		page: string;
	}

	let { checked, page }: Props = $props();
	const issue = $derived(
		`https://github.com/OlexiyOdarchuk/prostir/issues/new?template=comparison-correction.yml&title=${encodeURIComponent(`Comparison correction: ${page}`)}`
	);
</script>

<div class="foot">
	<p>{m.compare_checked({ date: checked })} <a href={issue}>{m.compare_fix()}</a></p>
	<p class="tm">{m.compare_trademarks()}</p>
</div>

<style>
	.foot {
		margin-top: var(--space-4);
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
	.foot p {
		margin-bottom: var(--space-2);
		max-width: var(--width-measure);
	}
	.tm {
		font-size: var(--text-xs);
	}
</style>
