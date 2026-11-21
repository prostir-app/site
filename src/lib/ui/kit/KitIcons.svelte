<!-- Gallery only: every icon of the set with its id, read from the sprite itself. -->
<script lang="ts">
	import sprite from '../icons/sprite.svg?raw';
	import Icon, { type IconName } from '../Icon.svelte';

	const names = [...sprite.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1] as IconName);
</script>

<ul class="icons">
	{#each names as name (name)}
		<li><Icon {name} /><code>{name}</code></li>
	{/each}
</ul>

<style>
	.icons {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
		gap: var(--space-3) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--text-xs);
	}
	li {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--color-accent-ink);
	}
	code {
		color: var(--color-text);
	}
</style>
