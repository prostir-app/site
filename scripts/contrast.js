// Contrast of the colour pairs the site draws, in both palettes, light and dark, read
// from the window's theme files like the tokens. 4.5:1 for text, 3:1 for the edges and
// symbols of controls (WCAG 1.4.3 and 1.4.11). Fails the check on any pair below.
import { loadThemes, loadWeb, PALETTES, SCHEMES } from './themes.js';

/** @typedef {[fg: string, bg: string, need: number]} Pair */
const SURFACES = ['background', 'surface', 'well'];
/** The colour fg on each of the page surfaces. @returns {Pair[]} */
const onSurfaces = (/** @type {string} */ fg, /** @type {number} */ need) => SURFACES.map((bg) => [fg, bg, need]);

/** @type {Pair[]} */
const PAIRS = [
	// Text and links on every surface they are set on.
	...onSurfaces('text', 4.5),
	...onSurfaces('text_muted', 4.5),
	...onSurfaces('accent_ink', 4.5),
	['text', 'control_hover', 4.5],
	['accent_text', 'accent', 4.5],
	['accent_text', 'accent_hover', 4.5],
	// Edges of controls, the focus ring, the symbols of marks and callouts.
	...onSurfaces('control_border', 3),
	...onSurfaces('focus', 3),
	...onSurfaces('ok', 3),
	...onSurfaces('warning', 3),
	...onSurfaces('danger', 3),
	['accent', 'surface', 3],
	// The site's own colours (web.toml): visited links, the honey marks, code blocks.
	...onSurfaces('link_visited', 4.5),
	...onSurfaces('seam', 3),
	['seam_ink', 'surface', 4.5],
	['seam_ink', 'background', 4.5],
	['text_muted', 'sidebar', 4.5],
	['code_text', 'code_bg', 4.5],
	['code_text', 'code_bar', 4.5],
	['code_muted', 'code_bg', 4.5],
	['code_focus', 'code_bg', 4.5],
	['code_fail', 'code_bg', 4.5],
	['code_border', 'code_bar', 3],
	['code_focus', 'code_bar', 3]
];

/** @param {string} hex */
function luminance(hex) {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

/** WCAG contrast ratio of two opaque colours (alpha is ignored). */
export function contrast(/** @type {string} */ a, /** @type {string} */ b) {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

const { palettes } = loadThemes();
const web = loadWeb();
const failures = [];
let checked = 0;
for (const id of PALETTES) {
	for (const scheme of SCHEMES) {
		const colours = { ...(palettes[id]?.[scheme] ?? {}), ...(web[scheme] ?? {}) };
		for (const [fg, bg, need] of PAIRS) {
			const a = colours[fg];
			const b = colours[bg];
			if (!a || !b) {
				failures.push(`${id} ${scheme}: ${fg} or ${bg} is missing`);
				continue;
			}
			const ratio = contrast(a, b);
			checked++;
			if (ratio < need) failures.push(`${id} ${scheme}: ${fg} ${a} on ${bg} ${b} is ${ratio.toFixed(2)}:1, needs ${need}:1`);
		}
	}
}
if (failures.length) {
	console.error(`Low contrast:\n  ${failures.join('\n  ')}`);
	process.exit(1);
}
console.log(`contrast: ${checked} pairs pass`);
