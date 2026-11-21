<!-- A row of short links shaped as chips: direct ways to one place each (a system's install tab). -->
<script lang="ts">
	let { label, items }: { label: string; items: readonly { label: string; href: string; own?: boolean }[] } = $props();
</script>

<ul class="chips" aria-label={label}>
	{#each items as item (item.href)}
		<li><a href={item.href} translate={item.own ? 'no' : undefined}>{item.label}</a></li>
	{/each}
</ul>

<style>
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		padding: 0 var(--space-4);
		border: var(--stroke) solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-background);
		color: var(--color-text);
		font-weight: var(--weight-medium);
		text-decoration: none;
	}
	a:hover {
		background: var(--color-control);
	}
</style>
