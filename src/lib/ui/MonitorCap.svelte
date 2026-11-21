<!--
	A monitor's caption, as in the headset: its name and size ("Prostir-2, 2560 × 1440").
	The site's motif: each part of a page is one of the monitors. Decorative, hidden from
	screen readers.
-->
<script lang="ts">
	let { name, size, muted = false }: { name: string; size: string; muted?: boolean } = $props();
</script>

<p class="cap" class:muted aria-hidden="true" translate="no"><span class="name">{name}</span> <span class="size">{size}</span></p>

<style>
	.cap {
		display: flex;
		gap: var(--space-2);
		margin: 0 0 var(--space-5);
		font-size: var(--text-xs);
	}
	.muted {
		margin-bottom: var(--space-4);
		color: var(--color-text-muted);
	}
	.name {
		font-weight: var(--weight-label);
	}
	.size {
		color: var(--color-text-muted);
		white-space: nowrap;
	}
</style>
