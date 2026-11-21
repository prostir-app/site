<!-- The first stop of the Tab key: straight to the page's content. -->
<script lang="ts">
	let { label = 'Skip to content' }: { label?: string } = $props();
</script>

<a class="skip" href="#main">{label}</a>

<style>
	.skip {
		position: absolute;
		inset-inline-start: var(--space-m);
		inset-block-start: var(--space-m);
		z-index: 10;
		padding: var(--space-xs) var(--space-m);
		border-radius: var(--radius);
		background: var(--color-accent);
		color: var(--color-accent-text);
		font-weight: 500;
		transform: translateY(-200%);
	}
	.skip:focus {
		transform: none;
	}
</style>
