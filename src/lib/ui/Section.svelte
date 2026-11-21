<!--
	A part of the home page: optionally a monitor caption, the heading and one line of
	intro, then its content. The id is the address anchor (/#what).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import MonitorCap from './MonitorCap.svelte';

	interface Props {
		id: string;
		title: string;
		intro?: string;
		cap?: readonly [string, string];
		/** The language of the part, when it is not the page's. */
		lang?: string;
		children: Snippet;
	}

	let { id, title, intro, cap, lang, children }: Props = $props();
</script>

<section {id} {lang} aria-labelledby="{id}-title">
	<div class="head">
		{#if cap}<MonitorCap name={cap[0]} size={cap[1]} />{/if}
		<h2 id="{id}-title">{title}</h2>
		{#if intro}<p class="intro">{intro}</p>{/if}
	</div>
	{@render children()}
</section>

<style>
	section {
		scroll-margin-top: 5rem;
	}
	.head {
		max-width: var(--width-measure);
		margin-bottom: var(--space-6);
	}
	.intro {
		color: var(--color-text-muted);
	}
</style>
