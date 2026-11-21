// Serves build/ the way GitHub Pages does (a folder's index.html, a 404 otherwise), for
// the tests: unlike `vite preview` it also serves what the steps after the build add
// (the search index). Usage: node scripts/serve.js [port]
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../build/', import.meta.url));
const port = Number(process.argv[2] ?? 4173);
const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.woff2': 'font/woff2',
	'.mp4': 'video/mp4',
	'.xml': 'application/xml',
	'.txt': 'text/plain; charset=utf-8',
	'.pagefind': 'application/octet-stream',
	'.pf_meta': 'application/octet-stream',
	'.pf_index': 'application/octet-stream',
	'.pf_fragment': 'application/octet-stream'
};

createServer((req, res) => {
	const path = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname));
	let file = join(root, path);
	if (!file.startsWith(root)) {
		res.writeHead(403).end();
		return;
	}
	if (existsSync(file) && statSync(file).isDirectory()) {
		if (!path.endsWith('/')) {
			res.writeHead(301, { location: `${path}/` }).end();
			return;
		}
		file = join(file, 'index.html');
	}
	if (!existsSync(file)) {
		// as GitHub Pages: the site's 404.html when there is one
		const page = join(root, '404.html');
		if (existsSync(page)) {
			res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
			createReadStream(page).pipe(res);
		} else res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
		return;
	}
	res.writeHead(200, { 'content-type': TYPES[/** @type {keyof typeof TYPES} */ (extname(file))] ?? 'application/octet-stream' });
	createReadStream(file).pipe(res);
}).listen(port, () => console.log(`serving build/ on http://localhost:${port}`));
