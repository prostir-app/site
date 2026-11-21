<!--
	A video that loads only when asked: a poster with a play button; with the script the
	press swaps it for the real file (muted, with controls), and the status line says when
	it is loading or did not load (with a link to the file). Without the script the poster
	is a plain link to the file. Nothing plays by itself.
-->
<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import Icon from './Icon.svelte';

	interface Props {
		src: string;
		poster: string;
		/** What pressing does, with the length: "Play the video, 20 s". */
		label: string;
	}

	let { src, poster, label }: Props = $props();
</script>

<div class="video" data-video>
	<button type="button" class="play" data-src={src} data-needs-js>
		<img src={poster} width="1280" height="720" alt="" loading="lazy" decoding="async">
		<span class="label"><Icon name="play" /><span>{label}</span></span>
	</button>
	<a class="nojs" href={src}><Icon name="play" /><span>{label}</span></a>
	<p class="state" role="status" data-loading={m.video_loading()} data-error={m.video_error()} data-error-link={m.video_error_link()}></p>
</div>

<style>
	.video {
		position: relative;
	}
	.play {
		position: relative;
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		border-radius: inherit;
		overflow: hidden;
		background: var(--color-video-bg);
		cursor: pointer;
	}
	.play img {
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		opacity: 0.85;
	}
	.label {
		position: absolute;
		inset-inline-start: var(--space-3);
		bottom: var(--space-3);
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 2.75rem;
		padding: 0 0.875rem;
		border-radius: var(--radius);
		background: var(--color-accent);
		color: var(--color-accent-text);
		font-weight: var(--weight-strong);
		font-size: var(--text-small);
	}
	.video :global(video) {
		width: 100%;
		aspect-ratio: 16 / 9;
		background: var(--color-video-bg);
	}
	.nojs {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 2.75rem;
		font-weight: var(--weight-strong);
	}
	:global(html.js) .nojs {
		display: none;
	}
	.state {
		margin: 0.375rem 0 0;
		font-size: var(--text-xs);
	}
	.state:empty {
		display: none;
	}
</style>
