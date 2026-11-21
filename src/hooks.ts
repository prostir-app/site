// /uk/install/fedora/ is the same route as /install/fedora/: the routes have no language
// in them, the address does.
import type { Reroute } from '@sveltejs/kit/hooks';
import { deLocalizeUrl } from '#lib/paraglide/runtime.js';

export const reroute: Reroute = ({ url }) => deLocalizeUrl(url).pathname;
