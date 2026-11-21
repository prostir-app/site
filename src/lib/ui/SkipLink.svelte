<!-- The first stop of the Tab key: straight to the page's content. -->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
</script>

<a class="skip" href="#main">{m.skip_to_content()}</a>

<style>
	.skip {
		position: fixed;
		inset-inline-start: var(--space-4);
		inset-block-start: var(--space-4);
		/* above the sticky header (40) and the bottom bar (50) */
		z-index: 60;
		padding: var(--space-2) var(--space-4);
		border-radius: var(--radius);
		background: var(--color-accent);
		color: var(--color-accent-text);
		font-weight: var(--weight-medium);
		transform: translateY(-200%);
	}
	.skip:focus {
		transform: none;
	}
</style>
