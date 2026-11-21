<!--
	A list of links between rules, each a full-width row (questions that lead to their
	answers). The rows read as text; the underline appears on hover and focus.
-->
<script lang="ts">
	let { items }: { items: readonly { label: string; href: string }[] } = $props();
</script>

<ul class="links">
	{#each items as item (item.href)}
		<li><a href={item.href}>{item.label}</a></li>
	{/each}
</ul>

<style>
	.links {
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		border-top: var(--stroke) solid var(--color-border);
	}
	li:last-child {
		border-bottom: var(--stroke) solid var(--color-border);
	}
	a {
		display: flex;
		align-items: center;
		min-height: 3rem;
		padding: var(--space-2) 0;
		line-height: 1.35;
		color: var(--color-text);
		text-decoration: none;
	}
	a:hover,
	a:focus-visible {
		color: var(--color-accent-ink);
		text-decoration: underline;
		text-decoration-thickness: 2px;
	}
</style>
