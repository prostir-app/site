// Check 4 of plans/site.md: in a build with the pseudo language (SITE_PSEUDO=1), every
// interface text on a /xx/ page comes in ⟦brackets⟧. Text outside them was written in
// the code instead of messages/, and the check fails with where it is.
// Not checked: page content shown in English ([data-content], a page with no copy in
// the language), code (also code kept in a template), names (translate="no"), and
// parts marked as another language (lang="uk" in the language list).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../build/', import.meta.url));
const root = join(build, 'xx');
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const SKIP = new Set(['code', 'pre', 'kbd', 'svg', 'samp', 'template']);
const ATTRS = ['aria-label', 'alt', 'title', 'placeholder', 'data-copied'];

/** @param {string} dir @returns {string[]} */
function walk(dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});
}

const decode = (/** @type {string} */ s) =>
	s
		.replace(/&nbsp;|&#160;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;|&#x27;/g, "'");

/** Text a reader sees that is not in brackets (the product name aside). */
function stray(/** @type {string} */ text) {
	// a message can hold others ("⟦{row}: not in {others}⟧"): take the innermost first
	let rest = decode(text);
	for (let before = ''; before !== rest; ) {
		before = rest;
		rest = rest.replace(/⟦[^⟦⟧]*⟧/g, '');
	}
	rest = rest.replace(/\bProstir\b/g, '');
	return /\p{L}/u.test(rest) ? rest.trim() : '';
}

/** @param {string} attrs @param {string} name */
const attr = (attrs, name) => new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(attrs)?.[1];

/** @type {string[]} */
let pages;
try {
	pages = walk(root).filter((f) => f.endsWith('.html'));
} catch {
	pages = [];
}
if (pages.length === 0) {
	console.error('No pages under build/xx/: build with SITE_PSEUDO=1 first.');
	process.exit(1);
}

const problems = [];
for (const file of pages) {
	const name = `/${relative(build, file).replace(/index\.html$/, '')}`;
	const html = readFileSync(file, 'utf8')
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, '');
	const fallback = /\sdata-content(?=[\s>=])/.test(html);

	// The window title and description: content on a page shown in English.
	const title = /<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? '';
	const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '';
	if (!fallback) {
		for (const [what, text] of [['title', title], ['description', description]]) {
			const s = stray(text ?? '');
			if (s) problems.push(`${name} ${what}: "${s}"`);
		}
	}

	/** @type {{ tag: string, skip: boolean }[]} */
	const stack = [];
	const body = html.slice(html.indexOf('<body'));
	for (const m of body.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>|([^<]+)/g)) {
		const [, close, tag = '', attrs = '', text] = m;
		const skipping = stack.at(-1)?.skip ?? false;
		if (text !== undefined) {
			const s = skipping ? '' : stray(text);
			if (s) problems.push(`${name} text in <${stack.at(-1)?.tag}>: "${s}"`);
			continue;
		}
		const t = tag.toLowerCase();
		if (close) {
			while (stack.length && stack.pop()?.tag !== t);
			continue;
		}
		const lang = attr(attrs, 'lang');
		const skip =
			skipping ||
			SKIP.has(t) ||
			/\sdata-content(?=[\s=]|$)/.test(attrs) ||
			attr(attrs, 'translate') === 'no' ||
			(lang !== undefined && lang !== 'xx');
		if (!skip) {
			for (const a of ATTRS) {
				const s = stray(attr(attrs, a) ?? '');
				if (s) problems.push(`${name} ${a} on <${t}>: "${s}"`);
			}
		}
		if (!VOID.has(t) && !attrs.trimEnd().endsWith('/')) stack.push({ tag: t, skip });
	}
}

if (problems.length) {
	console.error(`Text not from messages/ (shown without ⟦brackets⟧ under /xx/):\n  ${problems.join('\n  ')}`);
	process.exit(1);
}
console.log(`pseudo: ${pages.length} pages under /xx/, every interface text comes from messages/`);
