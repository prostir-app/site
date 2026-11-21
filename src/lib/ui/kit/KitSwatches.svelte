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
			<span class="sample {token}"></span>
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
	.sample.background {
		background: var(--color-background);
	}
	.sample.surface {
		background: var(--color-surface);
	}
	.sample.well {
		background: var(--color-well);
	}
	.sample.control {
		background: var(--color-control);
	}
	.sample.control-hover {
		background: var(--color-control-hover);
	}
	.sample.border {
		background: var(--color-border);
	}
	.sample.control-border {
		background: var(--color-control-border);
	}
	.sample.text {
		background: var(--color-text);
	}
	.sample.text-muted {
		background: var(--color-text-muted);
	}
	.sample.accent {
		background: var(--color-accent);
	}
	.sample.accent-hover {
		background: var(--color-accent-hover);
	}
	.sample.accent-ink {
		background: var(--color-accent-ink);
	}
	.sample.focus {
		background: var(--color-focus);
	}
	.sample.ok {
		background: var(--color-ok);
	}
	.sample.warning {
		background: var(--color-warning);
	}
	.sample.danger {
		background: var(--color-danger);
	}
</style>
