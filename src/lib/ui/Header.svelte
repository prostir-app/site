<!-- The top bar: the name of the app as a link home. Sections join it as they appear. -->
<script lang="ts">
	let { homeLabel = 'Prostir, home page' }: { homeLabel?: string } = $props();
</script>

<header class="header">
	<div class="inner">
		<a class="brand" href="/" aria-label={homeLabel}>
			<img src="/icon.svg" alt="" width="32" height="32">
			<span>Prostir</span>
		</a>
	</div>
</header>

<style>
	.header {
		background: var(--color-surface);
		border-block-end: var(--stroke) solid var(--color-border);
	}
	.inner {
		display: flex;
		align-items: center;
		gap: var(--space-l);
		min-height: 3.5rem;
		max-width: var(--width-page);
		margin-inline: auto;
		padding-inline: var(--width-gutter);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-xs);
		min-height: 2.75rem;
		color: var(--color-text);
		font-weight: 600;
		font-size: 1.125rem;
		text-decoration: none;
	}
	.brand img {
		width: 2rem;
		height: 2rem;
	}
</style>
