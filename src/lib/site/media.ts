// Pictures that show text, one per language: src/lib/media/<code>/<name>. A language
// without its own file gets the English one (the same fallback as for pages), so a new
// language needs only its files.
import { baseLocale, getLocale } from '#lib/paraglide/runtime.js';

const files = import.meta.glob<string>('/src/lib/media/*/*', { eager: true, query: '?url', import: 'default' });

/** The address of a picture in the page's language, or the English one. */
export function localMedia(name: string): string {
	const own = files[`/src/lib/media/${getLocale()}/${name}`];
	const en = files[`/src/lib/media/${baseLocale}/${name}`];
	const url = own ?? en;
	if (!url) throw new Error(`no src/lib/media/${baseLocale}/${name}`);
	return url;
}
