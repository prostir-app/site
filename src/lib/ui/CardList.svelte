<!-- Cards in as many columns as fit (one on a phone), as a list. -->
<script lang="ts">
	import { setContext, type Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
	setContext('card-list', true);
</script>

<ul class="cards">{@render children()}</ul>

<style>
	.cards {
		width: 100%;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
