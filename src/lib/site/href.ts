// Links inside the site, in the language of the page being rendered.
import { getLocale, localizeHref } from '#lib/paraglide/runtime.js';

/** /install/#firewall in English becomes /uk/install/#firewall on a Ukrainian page. */
export function href(path: string): string {
	const [p = '/', hash] = path.split('#');
	const local = localizeHref(p, { locale: getLocale() });
	return hash ? `${local}#${hash}` : local;
}
