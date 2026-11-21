// How the Markdown pages in content/<code>/ become Svelte (mdsvex, set up in vite.config.ts):
//  - Headings get the id written after them, "## Firewall {#firewall}": the anchors are
//    a contract (the app and the answers link to them), so they are the same in every
//    language. A heading without one gets an id from its words.
//  - The h2 and h3 headings go into the page's metadata as toc, for "On this page".
//  - With "answers: true" in the front matter (help pages), each h3 gets a "#" link to
//    share that answer, labelled in the page's language.
//  - Fenced code becomes the UI kit's CodeBlock (coloured at build time, Copy).
//  - The UI kit's content components are in scope in every page (no imports to write);
//    content may use only those (src/lib/ui/content.ts).
import { readFileSync } from 'node:fs';
import { mdsvex } from 'mdsvex';

/** @typedef {{ type: string, value?: string, depth?: number, lang?: string, children?: Node[], data?: Record<string, unknown> }} Node */

/** @param {Node} node @returns {string} */
const textOf = (node) => (node.value ?? '') + (node.children ?? []).map(textOf).join('');

/** The interface words a plugin needs, from the language's messages file (English if missing). */
function message(/** @type {string} */ locale, /** @type {string} */ key) {
	for (const code of [locale, 'en']) {
		try {
			const m = JSON.parse(readFileSync(new URL(`../messages/${code}.json`, import.meta.url), 'utf8'));
			if (typeof m[key] === 'string') return m[key];
		} catch {
			/* no such language file */
		}
	}
	return key;
}

/** The language of a content file, from its path (content/uk/...). */
const localeOf = (/** @type {string | undefined} */ path) => /[/\\]content[/\\]([^/\\]+)[/\\]/.exec(path ?? '')?.[1] ?? 'en';

const slug = (/** @type {string} */ s) =>
	s
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[^\p{L}\p{N}]+/gu, '-')
		.replace(/^-|-$/g, '');

function remarkHeadings() {
	/** @param {Node} tree @param {{ path?: string, filename?: string, data: Record<string, any> }} file */
	return (tree, file) => {
		const fm = (file.data.fm ??= {});
		const answers = fm.answers === true;
		const locale = localeOf(file.filename ?? file.path);
		/** @type {{ id: string, text: string, depth: number }[]} */
		const toc = [];
		const seen = new Set();
		for (const node of tree.children ?? []) {
			if (node.type !== 'heading' || !node.depth || node.depth < 2 || node.depth > 3) continue;
			const kids = node.children ?? [];
			const last = kids[kids.length - 1];
			let id = '';
			if (last?.type === 'text' && last.value) {
				const m = /\s*\{#([\w-]+)\}\s*$/.exec(last.value);
				if (m) {
					id = m[1] ?? '';
					last.value = last.value.slice(0, m.index);
				}
			}
			const text = textOf(node).trim();
			id ||= slug(text);
			if (seen.has(id)) throw new Error(`${file.filename}: two headings with the id "${id}"`);
			seen.add(id);
			node.data = { ...node.data, hProperties: { id } };
			toc.push({ id, text, depth: node.depth });
			if (answers && node.depth === 3) {
				const label = message(locale, 'answer_link').replaceAll('"', '&quot;');
				kids.push({ type: 'html', value: ` <a class="anchor" href="#${id}" aria-label="${label}">#</a>` });
			}
		}
		fm.toc = toc;

		// Links inside the site are written as English paths (/install/#firewall); a page in
		// another language links to that language's pages.
		if (locale !== 'en') {
			/** @param {Node & { url?: string }} node */
			const walk = (node) => {
				if (node.type === 'link' && node.url?.startsWith('/') && !node.url.startsWith('//')) node.url = `/${locale}${node.url}`;
				for (const child of node.children ?? []) walk(child);
			};
			walk(tree);
		}
	};
}

/**
 * Tables: a caption (the heading of their section, for screen readers) and scope on the
 * header cells, so every table on the site reads the same way.
 */
function rehypeTables() {
	/** @typedef {{ type: string, tagName?: string, value?: string, properties?: Record<string, unknown>, children?: HNode[] }} HNode */
	/** @param {HNode} node @returns {string} */
	const text = (node) => (node.value ?? '') + (node.children ?? []).map(text).join('');
	/** @param {HNode} tree */
	return (tree) => {
		let heading = '';
		/** @param {HNode} node */
		const walk = (node) => {
			for (const child of node.children ?? []) {
				if (child.type !== 'element') continue;
				if (/^h[23]$/.test(child.tagName ?? '')) heading = text(child).replace(/\s*#\s*$/, '').trim();
				if (child.tagName === 'table') {
					child.children = [
						{ type: 'element', tagName: 'caption', properties: { className: ['visually-hidden'] }, children: [{ type: 'text', value: heading }] },
						...(child.children ?? [])
					];
					/** @param {HNode} n */
					const scope = (n) => {
						if (n.tagName === 'th') n.properties = { ...n.properties, scope: 'col' };
						for (const c of n.children ?? []) scope(c);
					};
					scope(child);
					continue;
				}
				walk(child);
			}
		};
		walk(tree);
	};
}

/** Fenced code: the UI kit's CodeBlock. */
function highlighter(/** @type {string} */ code, /** @type {string | null | undefined} */ lang) {
	const known = ['sh', 'toml', 'json', 'text'];
	const l = lang === 'bash' || lang === 'shell' ? 'sh' : known.includes(lang ?? '') ? lang : 'text';
	return `<CodeBlock lang="${l}" code={${JSON.stringify(code)}} />`;
}

/** Puts the content components in scope of every Markdown page. */
function kitImports() {
	const line = "import { Callout, CodeBlock, Comparison, Figure, InstallTabs, Note, PlanList, SupportTable, Video } from '#lib/ui/content.ts';";
	return {
		name: 'prostir-kit-imports',
		/** @param {{ content: string, filename?: string }} input */
		markup({ content, filename }) {
			if (!filename?.endsWith('.md')) return;
			const instance = /<script(?![^>]*\bcontext=)(?![^>]*\bmodule\b)[^>]*>/.exec(content);
			if (instance) {
				const at = instance.index + instance[0].length;
				return { code: `${content.slice(0, at)}\n${line}\n${content.slice(at)}` };
			}
			return { code: `<script>\n${line}\n</script>\n${content}` };
		}
	};
}

/** The preprocessors for Markdown pages, in order. */
export function markdown() {
	return [
		mdsvex({
			extensions: ['.md'],
			smartypants: false, // keep the text as written: no automatic dashes or quotes
			remarkPlugins: [remarkHeadings],
			rehypePlugins: [rehypeTables],
			highlight: { highlighter }
		}),
		kitImports()
	];
}
