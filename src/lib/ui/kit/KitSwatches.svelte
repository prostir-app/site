<!-- Gallery only: every colour token of the surrounding scheme as a sample. -->
<script lang="ts">
	const tokens = [
		'background',
		'surface',
		'well',
		'control',
		'control-hover',
		'border',
		'control-border',
		'text',
		'text-muted',
		'accent',
		'accent-hover',
		'accent-ink',
		'focus',
		'ok',
		'warning',
		'danger'
	];
</script>

<ul class="swatches">
	{#each tokens as token (token)}
		<li>
			<span class="sample" style:background="var(--color-{token})"></span>
			<code>{token}</code>
		</li>
	{/each}
</ul>

<style>
	.swatches {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
		gap: var(--space-xs) var(--space-m);
		max-width: none;
		padding: 0;
		list-style: none;
		font-size: var(--text-small);
	}
	li {
		display: flex;
		align-items: center;
		gap: var(--space-xs);
	}
	.sample {
		width: 1.5rem;
		height: 1.5rem;
		flex: none;
		border-radius: var(--radius-small);
		border: var(--stroke) solid var(--color-control-border);
	}
</style>
