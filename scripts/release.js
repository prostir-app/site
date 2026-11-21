// The latest release, from the newest version tag (a pre-release, v0.2.0-test.1, does
// not count): data/release.json, which texts read as %version%. Generated before every
// build, never written by hand, so the home page cannot name an old version.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const git = (/** @type {string[]} */ args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const tag = git(['tag', '--list', 'v*', '--sort=-v:refname'])
	.split('\n')
	.find((t) => /^v\d+\.\d+\.\d+$/.test(t));
if (!tag) throw new Error('release: no version tag (vX.Y.Z) in this checkout; fetch the tags');
const release = { version: tag.slice(1), tag, date: git(['log', '-1', '--format=%cs', tag]) };
writeFileSync(new URL('../data/release.json', import.meta.url), `${JSON.stringify(release, null, '\t')}\n`);
