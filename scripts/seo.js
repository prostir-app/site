// Check 9 of plans/site.md on the built site: one h1 a page; the length of title and
// description; an absolute canonical; hreflang that each pair gives back; a link preview
// picture that is there and 1200x630; structured data that parses and says what it is;
// a sitemap with every page to index and none that is not.
//   node scripts/seo.js            (on build/, best after SITE_MODE=publish pnpm build)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const build = fileURLToPath(new URL('../build/', import.meta.url));
const ORIGIN = 'https://prostir.ishawyha.dev';

/** @param {string} dir @returns {string[]} */
const walk = (dir) =>
	readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});
const decode = (/** @type {string} */ s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

/** The width and height of a JPEG or PNG. @param {Buffer} b */
function size(b) {
	if (b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
	for (let i = 2; i < b.length; ) {
		const marker = b[i + 1] ?? 0;
		const length = b.readUInt16BE(i + 2);
		if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
		i += 2 + length;
	}
	return [0, 0];
}

const problems = [];
/** @type {Map<string, { indexed: boolean, alternates: Map<string, string> }>} */
const pages = new Map();
for (const f of walk(build).filter((f) => f.endsWith('.html'))) {
	const at = `/${relative(build, f).split(sep).join('/').replace(/index\.html$/, '')}`;
	if (/^\/(xx\/|([a-z]{2}\/)?_kit\/)/.test(at)) continue;
	const html = readFileSync(f, 'utf8');
	const say = (/** @type {string} */ what) => problems.push(`${at}: ${what}`);
	const indexed = !/<meta name="robots" content="noindex"/.test(html);
	const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
	if (h1 !== 1) say(`${h1} h1 headings, not one`);
	const title = decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '');
	if (title.length < 10 || title.length > 70) say(`title of ${title.length} characters (10 to 70): "${title}"`);
	const description = decode(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '');
	if (indexed && (description.length < 70 || description.length > 160)) say(`description of ${description.length} characters (70 to 160)`);
	const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1] ?? '';
	if (at !== '/404.html' && !canonical.startsWith(`${ORIGIN}/`)) say(`canonical "${canonical}" is not a full address of the site`);
	const image = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? '';
	if (!image.startsWith(`${ORIGIN}/`)) say(`og:image "${image}" is not a full address of the site`);
	else {
		try {
			const [w, h] = size(readFileSync(join(build, decodeURI(new URL(image).pathname))));
			if (w !== 1200 || h !== 630) say(`og:image is ${w}x${h}, not 1200x630`);
		} catch {
			say(`og:image ${image} is not in the build`);
		}
	}
	for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
		try {
			const data = JSON.parse(m[1] ?? '');
			if (data['@context'] !== 'https://schema.org' || typeof data['@type'] !== 'string') say('structured data without @context or @type');
		} catch (e) {
			say(`structured data does not parse: ${e}`);
		}
	}
	const alternates = new Map([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1] ?? '', m[2] ?? '']));
	if (!at.endsWith('.html')) pages.set(canonical, { indexed, alternates });
}
// hreflang: a page that names another as its translation is named back by it
for (const [address, page] of pages) {
	for (const [lang, other] of page.alternates) {
		if (lang === 'x-default' || other === address) continue;
		const back = pages.get(other);
		if (!back) problems.push(`${address}: hreflang ${lang} points to ${other}, which is not built`);
		else if (![...back.alternates.values()].includes(address)) problems.push(`${address}: ${other} (hreflang ${lang}) does not point back`);
	}
}
// the sitemap: every indexed page, no page with noindex
let sitemap = '';
try {
	sitemap = readFileSync(join(build, 'sitemap.xml'), 'utf8');
} catch {
	problems.push('no sitemap.xml');
}
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1] ?? '')));
for (const [address, page] of pages) {
	if (page.indexed && !listed.has(address)) problems.push(`sitemap.xml: ${address} is missing`);
	if (!page.indexed && listed.has(address)) problems.push(`sitemap.xml: ${address} has noindex`);
}

for (const p of problems) console.error(`seo: ${p}`);
if (problems.length) process.exit(1);
console.log(`seo: ${pages.size} pages checked`);
