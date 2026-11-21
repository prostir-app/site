// The site's navigation: the five sections of the header, the tree of the docs pages,
// and the pages that are planned but not written (shown as such, never as links).
import { m } from '#lib/paraglide/messages.js';
import type { Locale } from '#lib/paraglide/runtime.js';
import type { IconName } from '#lib/ui/Icon.svelte';

/** A message: the page's language, or the one asked for. */
type Words = (inputs?: Record<string, never>, options?: { locale?: Locale }) => string;

export type SectionKey = 'install' | 'guides' | 'compare' | 'help' | 'dev';

export interface Section {
	key: SectionKey;
	/** The English path of the section's first page. */
	path: string;
	label: Words;
	/** A shorter label for the phone's bottom bar. */
	short?: Words;
	icon?: IconName;
}

export const SECTIONS: readonly Section[] = [
	{ key: 'install', path: '/install/', label: m.nav_install, icon: 'install' },
	{ key: 'guides', path: '/guides/usb-cable/', label: m.nav_guides },
	{ key: 'compare', path: '/compare/', label: m.nav_compare, short: m.nav_compare_short, icon: 'compare' },
	{ key: 'help', path: '/help/', label: m.nav_help, icon: 'help' },
	{ key: 'dev', path: '/local-api/', label: m.nav_dev }
];

export interface TreeItem {
	label: () => string;
	/** English path with an optional #anchor; none: the page is not written yet. */
	path?: string;
}

export interface TreeGroup {
	section: SectionKey;
	label: () => string;
	items: readonly TreeItem[];
}

/** The docs tree, in reading order; previous and next follow it. */
export const TREE: readonly TreeGroup[] = [
	{
		section: 'guides',
		label: m.nav_guides,
		items: [
			{ label: m.tree_usb, path: '/guides/usb-cable/' },
			{ label: m.tree_firewall, path: '/install/#firewall' },
			{ label: m.tree_vpn },
			{ label: m.tree_gpu },
			{ label: m.tree_controls },
			{ label: m.tree_layouts },
			{ label: m.tree_cli, path: '/local-api/#ctl' },
			{ label: m.tree_update }
		]
	},
	{
		section: 'dev',
		label: m.nav_dev,
		items: [
			{ label: m.tree_api, path: '/local-api/' },
			{ label: m.tree_mcp, path: '/local-api/#mcp' },
			{ label: m.tree_how },
			{ label: m.tree_protocol }
		]
	}
];

/** Pages of the site map that are planned but not written yet. */
export const PLANNED: readonly (() => string)[] = [m.map_headsets, m.map_test_builds, m.map_changelog];

export const REPO = 'https://github.com/OlexiyOdarchuk/prostir';
