// Every page is plain HTML made at build time; the browser gets no Svelte runtime and no
// router. The one script is enhance.js (Layout.svelte).
export const prerender = true;
export const csr = false;
export const trailingSlash = 'always';
