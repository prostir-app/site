// Reads the window's theme files, the one source of the site's colours, radii and lines.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'smol-toml';

const root = new URL('../../crates/prostir-window/themes/', import.meta.url);
export const WEB_TOML = new URL('../src/lib/ui/tokens/web.toml', import.meta.url);

/** The built-in palettes, in the order they are offered. The first is the default. */
export const PALETTES = ['ink', 'graphite'];
export const SCHEMES = /** @type {const} */ (['light', 'dark']);

const HEX = /^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/;

/** @param {string} id */
function read(id) {
	const file = new URL(`${id}.toml`, root);
	const data = parse(readFileSync(file, 'utf8'));
	for (const scheme of SCHEMES) {
		const colours = data[scheme];
		if (!colours || typeof colours !== 'object') {
			throw new Error(`${fileURLToPath(file)}: no [${scheme}] table`);
		}
		for (const [key, value] of Object.entries(colours)) {
			if (typeof value !== 'string' || !HEX.test(value)) {
				throw new Error(`${fileURLToPath(file)}: [${scheme}] ${key} is not #RRGGBB or #RRGGBBAA`);
			}
		}
	}
	return data;
}

/**
 * Every palette with its colours; shape, type and motion come from ink.toml, like in the
 * window.
 */
export function loadThemes() {
	const ink = read('ink');
	/** @type {Record<string, {name: string, light: Record<string, string>, dark: Record<string, string>}>} */
	const palettes = {};
	for (const id of PALETTES) {
		const data = id === 'ink' ? ink : read(id);
		palettes[id] = {
			name: String(data.name),
			light: /** @type {Record<string, string>} */ (data.light),
			dark: /** @type {Record<string, string>} */ (data.dark)
		};
	}
	return {
		palettes,
		shape: /** @type {Record<string, number>} */ (ink.shape),
		type: /** @type {Record<string, string | number>} */ (ink.type),
		motion: /** @type {Record<string, number>} */ (ink.motion)
	};
}

export function loadWeb() {
	return /** @type {Record<string, Record<string, any>>} */ (parse(readFileSync(WEB_TOML, 'utf8')));
}
