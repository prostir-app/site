<!--
	Who Prostir is for: situations, each a title and a line or two under a rule (the
	searches people make, answered in plain words). An optional link leads on.
-->
<script lang="ts" module>
	export interface Scenario {
		title: string;
		text: string;
		link?: { label: string; href: string };
	}
</script>

<script lang="ts">
	let { items }: { items: readonly Scenario[] } = $props();
</script>

<ul class="who">
	{#each items as s (s.title)}
		<li>
			<h3>{s.title}</h3>
			<p>{s.text}</p>
			{#if s.link}<p><a href={s.link.href}>{s.link.label}</a></p>{/if}
		</li>
	{/each}
</ul>

<style>
	.who {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18.75rem), 1fr));
		gap: var(--space-6) var(--space-7);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		padding-top: var(--space-4);
		border-top: 2px solid var(--color-border);
	}
	h3 {
		margin-bottom: var(--space-2);
		font-size: var(--text-lead);
	}
	p {
		max-width: 52ch;
		color: var(--color-text-muted);
	}
	p + p {
		margin-top: var(--space-2);
	}
</style>
