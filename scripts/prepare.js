// Runs before every dev, build and check: CSS tokens from the window themes, the latest
// release from the tags, the list of languages from messages/, and the compiled
// Paraglide messages.
import './tokens.js';
import './release.js';
import './dates.js';
import { existsSync } from 'node:fs';
import { compile } from '@inlang/paraglide-js';
import { BASE, prepareLocales, readMessages } from './locales.js';
import { PARAGLIDE } from './paraglide.js';

prepareLocales();
// A dev server writes the same folder when messages change; a clash is tried again.
for (let i = 0; ; i++) {
	try {
		await compile(PARAGLIDE);
		break;
	} catch (e) {
		if (i >= 4 || !(e instanceof Error && 'code' in e && (e.code === 'ENOTEMPTY' || e.code === 'ENOENT'))) throw e;
		await new Promise((r) => setTimeout(r, 300));
	}
}

// Paraglide only warns when it cannot read the messages; stop here instead of building
// a site without text.
const out = new URL(`../${PARAGLIDE.outdir}/messages/`, import.meta.url);
const missing = Object.keys(readMessages(BASE)).filter((k) => k !== '$schema' && !existsSync(new URL(`${k}.js`, out)));
if (missing.length) throw new Error(`Paraglide did not compile: ${missing.join(', ')}`);
