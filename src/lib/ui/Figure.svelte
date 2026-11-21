<!--
	A picture with an optional caption. alt is required; pass alt="" only for a picture
	that adds nothing to the text. width and height keep the page from jumping while it
	loads.
-->
<script lang="ts">
	interface Props {
		src: string;
		alt: string;
		width: number;
		height: number;
		caption?: string;
		/** "eager" for a picture on the first screen. */
		loading?: 'lazy' | 'eager';
	}

	let { src, alt, width, height, caption, loading = 'lazy' }: Props = $props();
</script>

<figure class="figure">
	<img {src} {alt} {width} {height} {loading} decoding="async">
	{#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>

<style>
	.figure {
		margin: var(--space-l) 0;
	}
	img {
		display: block;
		max-width: 100%;
		height: auto;
		border-radius: var(--radius-large);
		border: var(--stroke) solid var(--color-border);
	}
	figcaption {
		margin-block-start: var(--space-xs);
		font-size: var(--text-small);
		color: var(--color-text-muted);
	}
</style>
