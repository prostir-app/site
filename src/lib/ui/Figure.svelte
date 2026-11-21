<!--
	A picture with an optional caption. alt is required; pass alt="" only for a picture
	that adds nothing to the text. width and height keep the page from jumping while it
	loads. srcset and sizes offer smaller files to small screens.
-->
<script lang="ts">
	interface Props {
		src: string;
		alt: string;
		width: number;
		height: number;
		srcset?: string;
		sizes?: string;
		caption?: string;
		/** "eager" for a picture on the first screen. */
		loading?: 'lazy' | 'eager';
		/** No frame and no rounding, for a picture inside a monitor of the scene. */
		bare?: boolean;
	}

	let { src, alt, width, height, srcset, sizes, caption, loading = 'lazy', bare = false }: Props = $props();
</script>

<figure class="figure" class:bare>
	<img {src} {srcset} {sizes} {alt} {width} {height} {loading} decoding="async">
	{#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>

<style>
	.figure {
		margin: 0;
	}
	img {
		width: 100%;
		border-radius: var(--radius-large);
	}
	.bare img {
		border-radius: 0;
	}
	figcaption {
		margin-top: var(--space-3);
		font-size: var(--text-xs);
		color: var(--color-text-muted);
	}
	.bare figcaption {
		margin: var(--space-2) var(--space-3) 0;
	}
</style>
