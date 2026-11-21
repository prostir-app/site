<!--
	An icon of the site's own set (icons/sprite.svg): a 24 px grid, 1.6 stroke, mitred
	corners and one tinted "screen" area per icon, the shape the app icon is built from.
	Everything is currentColor, so icons follow the text and the theme. Always decorative
	(aria-hidden): the words next to an icon carry the meaning.
-->
<script lang="ts" module>
	export type IconName =
		| 'install' | 'headset' | 'monitor' | 'arc' | 'keyboard' | 'wifi' | 'cable' | 'privacy'
		| 'opensource' | 'magnet' | 'help' | 'plans' | 'compare' | 'map' | 'theme' | 'copy'
		| 'play' | 'close' | 'laptop' | 'sound' | 'hand' | 'cinema' | 'pcs' | 'room' | 'go'
		| 'external' | 'search' | 'turn' | 'mark-yes' | 'mark-part' | 'mark-no' | 'mark-nodata';
</script>

<script lang="ts">
	import sprite from './icons/sprite.svg?url';

	interface Props {
		name: IconName;
		/** s: 18 px, m: 22 px (default), l: 30 px. */
		size?: 's' | 'm' | 'l';
		/** Mirrored, for the left-turning arrow. */
		flip?: boolean;
	}

	let { name, size = 'm', flip = false }: Props = $props();
</script>

<svg class="icon {size}" class:flip aria-hidden="true" focusable="false"><use href="{sprite}#{name}" /></svg>

<style>
	.icon {
		flex: none;
		width: 1.375rem;
		height: 1.375rem;
	}
	.s {
		width: 1.125rem;
		height: 1.125rem;
	}
	.l {
		width: 1.875rem;
		height: 1.875rem;
	}
	.flip {
		transform: scaleX(-1);
	}
</style>
