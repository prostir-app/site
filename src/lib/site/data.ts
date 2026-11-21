// The data files in site/data/, read at build time, with their words from messages/ in
// the language of the page. A key named in a data file but missing in messages stops the
// build instead of showing an empty cell.
import { m } from '#lib/paraglide/messages.js';
import { getLocale } from '#lib/paraglide/runtime.js';
import support from '../../../data/support.json';
import install from '../../../data/install.json';
import compare from '../../../data/compare.json';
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

function entry(x: { id: string; name: string; state: string; version?: string; note?: string }): SupportEntry {
	const state = x.state as SupportState;
	if (!(state in LEVEL)) throw new Error(`support.json: ${x.id} has an unknown state "${x.state}"`);
	return {
		id: x.id,
		name: x.name,
		state,
		label: msg(`support_state_${state.replace('-', '_')}`, { version: x.version ?? '' }),
		...(x.note ? { note: msg(x.note) } : {}),
		level: LEVEL[state]
	};
}

export const supportSystems = (): SupportEntry[] => support.systems.map(entry);
export const supportHeadsets = (): SupportEntry[] => support.headsets.map(entry);

/** Systems and headsets that are planned, for "What is next". */
export const planned = (): SupportEntry[] =>
	[...supportSystems(), ...supportHeadsets()].filter((x) => x.state === 'planned' || x.state === 'later' || x.state === 'test-build');

/**
 * Fills the names from the data file into a text: %desktops% (the desktops that work),
 * %os%, %headsets% (the headsets Prostir is made for), %family% (their family, "Meta
 * Quest"). Titles and descriptions use them; feature copy stays generic.
 */
export function fillData(text: string): string {
	if (!text.includes('%')) return text;
	const works = support.systems.filter((x) => x.state === 'works');
	const primary = support.headsets.filter((h) => h.primary);
	return text
		.replaceAll('%desktops%', list(works.map((x) => x.short)))
		.replaceAll('%os%', list([...new Set(works.map((x) => x.os))]))
		.replaceAll('%headsets%', list(primary.map((h) => h.name)))
		.replaceAll('%family%', list([...new Set(primary.map((h) => h.family))]));
}

// ---------- install ----------

export interface InstallSystem {
	id: string;
	name: string;
	note: string;
	code: string;
}

export const installSystems = (): InstallSystem[] =>
	install.systems.map((s) => ({
		id: s.id,
		name: 'nameKey' in s && s.nameKey ? msg(s.nameKey) : (s.name ?? s.id),
		note: msg(s.note),
		code: s.code
	}));

export const defaultSystem = install.default;

// ---------- comparison ----------

const MARK: Record<string, MarkValue> = { yes: 'yes', partial: 'partial', no: 'no', unknown: 'unknown', fill: 'fill' };

export const compareDraft = compare.draft;

export const compareProducts = (): ComparisonProduct[] =>
	compare.products.map((p) => ({ id: p.id, name: p.name, mark: p.mark as ComparisonProduct['mark'], ...(p.mono ? { mono: p.mono } : {}) }));

export function compareRows(onlyTop = false): ComparisonRow[] {
	return compare.rows
		.filter((r) => !onlyTop || ('top' in r && r.top))
		.map((r) => ({
			id: r.id,
			label: msg(`compare_row_${r.id}`),
			cells: r.cells.map((c) => {
				const [v, note] = Array.isArray(c) ? c : [c, undefined];
				const value = MARK[v ?? ''];
				if (!value) throw new Error(`compare.json: ${r.id} has an unknown value "${v}"`);
				return note ? { value, note: msg(`compare_note_${note}`) } : { value };
			})
		}));
}
