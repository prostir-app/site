// The site's languages are the files in messages/: a new language is a new
// messages/<code>.json (plus its pages in content/<code>/ later), no code. This script
// writes project.inlang/settings.json from those files, so the list of languages is never
// edited by hand, and checks that each file describes itself:
//   meta_language_name   the language's own name ("Українська")
//   meta_language_short  its own short name for the language switch ("Укр")
//   meta_og_locale       for Open Graph ("uk_UA")
//   meta_script          the alphabet beside Latin its text needs ("cyrillic"), or "latin":
//                        the page fetches that font first (src/lib/ui/fonts/)
//   meta_status          "full" (checked to be complete) or "partial"
//
// SITE_PSEUDO=1 adds the pseudo language xx: every English string in brackets and
// longer, the pages too (content/xx/, a copy of English that scripts/markdown.js puts in
// brackets). It is never published; a page under /xx/ shows any text that is written
// in the code instead of coming from messages or content (scripts/pseudo-check.js).
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

export const BASE = 'en';
export const PSEUDO = 'xx';
const dir = new URL('../messages/', import.meta.url);
const project = new URL('../project.inlang/', import.meta.url);

/** @param {string} code @returns {Record<string, unknown>} */
export function readMessages(code) {
	return JSON.parse(readFileSync(new URL(`${code}.json`, dir), 'utf8'));
}

// Accented look-alikes keep the pseudo text readable while no English word survives.
const ACCENT = /** @type {Record<string, string>} */ (
	Object.fromEntries([...'aceinorsuyACEINORSUY'].map((c, i) => [c, [...'áçéîñöŕšüýÁÇÉÎÑÖŔŠÜÝ'][i]]))
);

/** Pseudo text: placeholders like {count} or %os% and the name Prostir stay as they are. @param {string} text */
export function pseudo(text) {
	const parts = text.split(/(\{[^}]*\}|%[a-z]+%|\bProstir\b)/);
	const kept = (/** @type {string} */ p) => p.startsWith('{') || /^%[a-z]+%$/.test(p) || p === 'Prostir';
	const body = parts.map((p) => (kept(p) ? p : [...p].map((c) => ACCENT[c] ?? c).join(''))).join('');
	const plain = parts.filter((p) => !kept(p)).join('');
	return `⟦${body}${'~'.repeat(Math.ceil(plain.length * 0.3))}⟧`;
}

/** @param {unknown} value @returns {unknown} */
function pseudoValue(value) {
	if (typeof value === 'string') return pseudo(value);
	if (Array.isArray(value)) return value.map(pseudoValue);
	if (value && typeof value === 'object') {
		// Variants: only the texts in "match" are shown to readers.
		const v = /** @type {Record<string, unknown>} */ (value);
		if (v.match && typeof v.match === 'object') {
			return { ...v, match: Object.fromEntries(Object.entries(v.match).map(([k, t]) => [k, pseudoValue(t)])) };
		}
	}
	return value;
}

function writePseudo() {
	const en = readMessages(BASE);
	/** @type {Record<string, unknown>} */
	const xx = {};
	for (const [key, value] of Object.entries(en)) {
		if (key === '$schema') xx[key] = value;
		else if (key === 'meta_og_locale') xx[key] = 'en_XA';
		else if (key === 'meta_script') xx[key] = value;
		else if (key === 'meta_language_short') xx[key] = 'Xx';
		else if (key === 'meta_status') xx[key] = 'partial';
		else xx[key] = pseudoValue(value);
	}
	writeFileSync(new URL(`${PSEUDO}.json`, dir), `${JSON.stringify(xx, null, '\t')}\n`);
}

/** The languages, the base one first, then by code. */
export function listLocales() {
	const codes = readdirSync(dir)
		.filter((f) => f.endsWith('.json'))
		.map((f) => f.slice(0, -'.json'.length));
	return [BASE, ...codes.filter((c) => c !== BASE).sort()];
}

/** Writes (or removes) xx.json, checks every file and writes project.inlang/settings.json. */
export function prepareLocales() {
	const pseudoPages = new URL(`../content/${PSEUDO}/`, import.meta.url);
	rmSync(pseudoPages, { recursive: true, force: true });
	if (process.env.SITE_PSEUDO === '1') {
		writePseudo();
		cpSync(new URL(`../content/${BASE}/`, import.meta.url), pseudoPages, { recursive: true });
	} else rmSync(new URL(`${PSEUDO}.json`, dir), { force: true });

	const locales = listLocales();
	const problems = [];
	for (const code of locales) {
		const m = readMessages(code);
		for (const key of ['meta_language_name', 'meta_language_short', 'meta_og_locale', 'meta_script', 'meta_status']) {
			if (typeof m[key] !== 'string' || m[key] === '') problems.push(`messages/${code}.json: ${key} is missing`);
		}
		const font = new URL(`../src/lib/ui/fonts/commissioner-${m.meta_script}-wght-normal.woff2`, import.meta.url);
		if (typeof m.meta_script === 'string' && !existsSync(font)) {
			problems.push(`messages/${code}.json: no font for meta_script "${m.meta_script}" (src/lib/ui/fonts/commissioner-${m.meta_script}-wght-normal.woff2)`);
		}
		if (m.meta_status !== 'full' && m.meta_status !== 'partial') {
			problems.push(`messages/${code}.json: meta_status is "full" or "partial"`);
		}
	}
	if (readMessages(BASE).meta_status !== 'full') problems.push(`messages/${BASE}.json must be "full"`);
	if (problems.length) {
		throw new Error(problems.join('\n'));
	}

	mkdirSync(project, { recursive: true });
	const settings = {
		$schema: 'https://inlang.com/schema/project-settings',
		baseLocale: BASE,
		locales,
		// The plugin is read from node_modules, pinned in package.json: no fetch at build.
		modules: ['./node_modules/@inlang/plugin-message-format/dist/index.js'],
		'plugin.inlang.messageFormat': { pathPattern: './messages/{locale}.json' }
	};
	writeFileSync(new URL('settings.json', project), `${JSON.stringify(settings, null, '\t')}\n`);
	return locales;
}
