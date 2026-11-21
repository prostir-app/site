// The data files in site/data/, read at build time, with their words from messages/ in
// the language of the page. A key named in a data file but missing in messages stops the
// build instead of showing an empty cell.
import { m } from '#lib/paraglide/messages.js';
import { getLocale } from '#lib/paraglide/runtime.js';
import support from '../../../data/support.json';
import install from '../../../data/install.json';
import compare from '../../../data/compare.json';
import release from '../../../data/release.json';
import type { MarkValue } from '#lib/ui/Mark.svelte';
import type { ComparisonProduct, ComparisonRow } from '#lib/ui/ComparisonTable.svelte';

type Message = (inputs?: Record<string, unknown>) => string;

/** A message by its key, from a data file. */
export function msg(key: string, inputs?: Record<string, unknown>): string {
	const fn = (m as unknown as Record<string, Message | undefined>)[key];
	if (typeof fn !== 'function') throw new Error(`messages: no "${key}" (named in site/data/)`);
	return fn(inputs);
}

/** "A, B and C" in the page's language. */
export function list(items: readonly string[]): string {
	try {
		return new Intl.ListFormat(getLocale(), { type: 'conjunction' }).format(items);
	} catch {
		return items.join(', ');
	}
}

// ---------- systems and headsets ----------

export type SupportState = 'works' | 'planned' | 'later' | 'tested-author' | 'untested' | 'test-build';

export interface SupportEntry {
	id: string;
	name: string;
	/** The name is the product's own (KDE Plasma, Pico), the same in every language. */
	own: boolean;
	state: SupportState;
	/** The state in words, with its version. */
	label: string;
	note?: string;
	/** ok: works or tested; maybe: should work, not tested; later: not yet. */
	level: 'ok' | 'maybe' | 'later';
}

const LEVEL: Record<SupportState, SupportEntry['level']> = {
	works: 'ok',
	'tested-author': 'ok',
	untested: 'maybe',
	'test-build': 'maybe',
	planned: 'later',
	later: 'later'
};

function label(state: SupportState, version?: string): string {
	if (state === 'planned' && !version) return msg('support_state_planned_open');
	return msg(`support_state_${state.replace('-', '_')}`, { version: version ?? '' });
}

function entry(x: { id: string; name: string; own?: boolean; state: string; version?: string; note?: string }): SupportEntry {
	const state = x.state as SupportState;
	if (!(state in LEVEL)) throw new Error(`support.json: ${x.id} has an unknown state "${x.state}"`);
	return {
		id: x.id,
		name: x.name,
		own: x.own ?? true,
		state,
		label: label(state, x.version),
		...(x.note ? { note: msg(x.note) } : {}),
		level: LEVEL[state]
	};
}

export const supportSystems = (): SupportEntry[] => support.systems.map(entry);

export interface HeadsetFamily extends SupportEntry {
	/** The headset's system: Horizon OS, Pico OS. */
	platform?: string;
	/** The models of the family Prostir is built for. */
	models: string[];
	/** The models someone has confirmed, with a report. */
	tested: string[];
}

/** Headsets by family: what matters is the system and its OpenXR runtime, not the model. */
export const headsetFamilies = (): HeadsetFamily[] =>
	support.headsets.map((h) => ({
		...entry({ ...h, name: 'nameKey' in h && h.nameKey ? msg(h.nameKey) : (h.name ?? h.id), own: !('nameKey' in h && h.nameKey) }),
		...('platform' in h && h.platform ? { platform: h.platform } : {}),
		models: h.models,
		tested: h.tested
	}));

/** Headsets Prostir does not run on (the reason is in support_unsupported). */
export const unsupportedHeadsets = (): string[] => support.unsupported;

/** Systems and headset families that are coming, for "What is next". */
export const planned = (): SupportEntry[] =>
	[...supportSystems(), ...headsetFamilies()].filter((x) => x.state === 'planned' || x.state === 'later' || x.state === 'test-build');

/**
 * Fills the names from the data file into a text: %desktops% (the desktops that work),
 * %os%, %headsets% (the headsets Prostir is made for), %family% (their family, "Meta
 * Quest"), %version% (the latest release, from the tags). Titles and descriptions use
 * them; feature copy stays generic.
 */
export function fillData(text: string): string {
	if (!text.includes('%')) return text;
	const works = support.systems.filter((x) => x.state === 'works');
	const primary = support.headsets.filter((h) => 'primary' in h && h.primary);
	return text
		.replaceAll('%desktops%', list(works.map((x) => x.short)))
		.replaceAll('%os%', list([...new Set(works.map((x) => x.os))]))
		.replaceAll('%headsets%', list(primary.flatMap((h) => (h.tested.length ? h.tested : h.models))))
		.replaceAll('%version%', release.version)
		.replaceAll('%family%', list(primary.map((h) => ('name' in h && h.name ? h.name : h.id))));
}

// ---------- install ----------

export interface InstallSystem {
	id: string;
	name: string;
	/** The name is the system's own (Fedora), not words from messages ("Archive"). */
	own: boolean;
	note: string;
	code: string;
}

export const installSystems = (): InstallSystem[] =>
	install.systems.map((s) => ({
		id: s.id,
		name: 'nameKey' in s && s.nameKey ? msg(s.nameKey) : (s.name ?? s.id),
		own: !('nameKey' in s && s.nameKey),
		note: msg(s.note),
		code: s.code
	}));

export const defaultSystem = install.default;

// ---------- comparison ----------

const MARK: Record<string, MarkValue> = { yes: 'yes', partial: 'partial', no: 'no', unknown: 'unknown', fill: 'fill' };

export const compareDraft = compare.draft;

export const compareProducts = (): ComparisonProduct[] =>
	compare.products.map((p) => ({ id: p.id, name: p.name, mark: p.mark as ComparisonProduct['mark'], ...(p.mono ? { mono: p.mono } : {}) }));

/** A cell as written: a value, [value, note] or { v, note, src }. */
type Cell = string | readonly (string | null)[] | { v: string; note?: string; src?: string };
const cell = (c: Cell): [string, string | undefined] =>
	typeof c === 'string' ? [c, undefined] : Array.isArray(c) ? [c[0] ?? '', c[1] ?? undefined] : [(c as { v: string }).v, (c as { note?: string }).note];

/**
 * For the home page, from the same rows as the table: the top rows where Prostir has it
 * and others do not ("{row}: not in {others}"), and the rows where others are ahead.
 */
export function compareSummary(): { wins: string[]; ahead: string } {
	const names = compare.products.map((p) => p.name);
	const value = (c: Cell) => cell(c)[0];
	const wins = compare.rows
		.filter((r) => 'top' in r && r.top && value(r.cells[0] as Cell) === 'yes')
		.map((r) => ({ r, others: names.filter((_, i) => i > 0 && value(r.cells[i] as Cell) === 'no') }))
		.filter((x) => x.others.length)
		.map((x) => msg('compare_better', { row: msg(`compare_row_${x.r.id}`), others: list(x.others) }));
	const ahead = compare.rows
		.filter((r) => value(r.cells[0] as Cell) !== 'yes' && r.cells.slice(1).some((c) => value(c as Cell) === 'yes'))
		.map((r) => msg(`compare_row_${r.id}`).toLowerCase());
	return { wins, ahead: msg('compare_ahead', { rows: list(ahead) }) };
}

export function compareRows(onlyTop = false): ComparisonRow[] {
	return compare.rows
		.filter((r) => !onlyTop || ('top' in r && r.top))
		.map((r) => ({
			id: r.id,
			label: msg(`compare_row_${r.id}`),
			cells: r.cells.map((c) => {
				const [v, note] = cell(c);
				const value = MARK[v ?? ''];
				if (!value) throw new Error(`compare.json: ${r.id} has an unknown value "${v}"`);
				return note ? { value, note: msg(`compare_note_${note}`) } : { value };
			})
		}));
}
