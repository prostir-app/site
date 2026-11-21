// Every page written in Markdown (content/<code>/<path>.md), in the language of the
// address, or in English when it is not translated yet.
import { error } from '@sveltejs/kit';
import { getLocale } from '#lib/paraglide/runtime.js';
import { contentPage, contentPaths, contentMeta } from '#lib/site/content.ts';
import { TREE } from '#lib/site/nav.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => contentPaths().map((p) => ({ path: p.replace(/^\/|\/$/g, '') }));

export const load: PageLoad = async ({ params }) => {
	// The rest of the address keeps its trailing slash: "guides/usb-cable/".
	const rest = (params.path ?? '').replace(/\/+$/, '');
	const path = rest ? `/${rest}/` : '/';
	const locale = getLocale();
	const page = await contentPage(path, locale);
	if (!page) error(404);

	// Previous and next follow the docs tree; their names come from those pages.
	const order = TREE.flatMap((g) => g.items)
		.map((i) => i.path)
		.filter((p): p is string => !!p && !p.includes('#'));
	const at = order.indexOf(path);
	const link = async (p: string | undefined) => {
		if (!p) return undefined;
		const meta = await contentMeta(p, locale);
		return meta ? { label: meta.nav_title ?? meta.title, path: p } : undefined;
	};
	return {
		path,
		component: page.component,
		meta: page.meta,
		prev: at > 0 ? await link(order[at - 1]) : undefined,
		next: at >= 0 ? await link(order[at + 1]) : undefined
	};
};
