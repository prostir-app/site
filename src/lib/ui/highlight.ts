// Syntax highlighting at build time with Shiki. The result carries classes, not inline
// styles, so the colours come from the tokens (CodeBlock.svelte) and the page needs no
// 'unsafe-inline' in its CSP. Nothing of this reaches the browser: pages have no JS.
import { createCssVariablesTheme, createHighlighterCoreSync, type ShikiTransformer } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import shellscript from 'shiki/langs/shellscript.mjs';
import toml from 'shiki/langs/toml.mjs';
import json from 'shiki/langs/json.mjs';

export type CodeLang = 'sh' | 'toml' | 'json' | 'text';

const theme = createCssVariablesTheme({ name: 'tokens', variablePrefix: '--shiki-' });

const highlighter = createHighlighterCoreSync({
	themes: [theme],
	langs: [shellscript, toml, json],
	engine: createJavaScriptRegexEngine()
});

const VAR = /var\(--shiki-(?:token-)?([a-z-]+)/;
const STYLED = new Set(['comment', 'keyword', 'function']);

/** Turns Shiki's inline colours into classes like `t-keyword`, and marks shell prompts. */
function classes(lang: CodeLang, lines: string[]): ShikiTransformer {
	let continued = false;
	return {
		pre(node) {
			delete node.properties.style;
			node.properties.class = undefined;
			node.properties.tabindex = undefined;
		},
		line(node, n) {
			const text = lines[n - 1] ?? '';
			// A prompt for each command, not for comments, empty lines or a line that
			// continues the one before.
			const prompt = lang === 'sh' && !continued && text.trim() !== '' && !text.trimStart().startsWith('#');
			continued = lang === 'sh' && text.trimEnd().endsWith('\\');
			node.properties.class = prompt ? 'line cmd' : 'line';
			// Plain words need no element of their own: fewer nodes, a lighter page.
			node.children = node.children.flatMap((c) =>
				c.type === 'element' && c.tagName === 'span' && !c.properties.class ? c.children : [c]
			);
		},
		span(node) {
			const style = String(node.properties.style ?? '');
			delete node.properties.style;
			const m = VAR.exec(style);
			// Only the kinds CodeBlock colours get a class; the rest is plain text.
			if (m?.[1] && STYLED.has(m[1])) node.properties.class = `t-${m[1]}`;
		}
	};
}

const SHIKI_LANG: Record<CodeLang, string> = { sh: 'shellscript', toml: 'toml', json: 'json', text: 'text' };

/** The inner HTML of a `<code>` element for this code. */
export function highlight(code: string, lang: CodeLang): string {
	const text = code.replace(/\n$/, '');
	const html = highlighter.codeToHtml(text, {
		lang: SHIKI_LANG[lang],
		theme: 'tokens',
		transformers: [classes(lang, text.split('\n'))]
	});
	// Keep only what is inside <pre><code>...</code></pre>.
	const start = html.indexOf('<code>') + '<code>'.length;
	const end = html.lastIndexOf('</code>');
	return html.slice(start, end);
}
