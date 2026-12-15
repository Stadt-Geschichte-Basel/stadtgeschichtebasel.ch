import { createReadStream, existsSync, statSync } from 'fs';
import { createServer } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

/**
 * Serves a static build on localhost, without any dependency and without contacting the CMS.
 * SvelteKit writes each page as `<path>.html`, so the server tries `<path>.html` for a URL without extension.
 * It answers an unknown URL with `404.html` and status 404, as GitHub Pages does.
 * Usage: node src/lib/serveBuild.mjs [buildDir] [port]
 */

/**
 * Content types of the files in the build.
 * @type {Record<string, string>}
 */
const contentTypes = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.webmanifest': 'application/manifest+json; charset=utf-8',
	'.xml': 'application/xml; charset=utf-8',
	'.txt': 'text/plain; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.jpg': 'image/jpeg',
	'.gif': 'image/gif',
	'.ico': 'image/x-icon',
	'.woff2': 'font/woff2',
	'.pdf': 'application/pdf'
};

/**
 * Finds the file for a URL path.
 * @param {string} root - Absolute path of the build directory.
 * @param {string} urlPath - Path of the request URL.
 * @returns {string|null} Absolute path of the file, or null if there is none.
 */
export function resolveFile(root, urlPath) {
	let decoded;
	try {
		decoded = decodeURIComponent(urlPath);
	} catch {
		return null;
	}
	const base = path.join(root, decoded);
	// Refuse paths outside the build directory
	if (base !== root && !base.startsWith(root + path.sep)) return null;

	const candidates = [base, `${base}.html`, path.join(base, 'index.html')];
	return candidates.find((file) => existsSync(file) && statSync(file).isFile()) ?? null;
}

/**
 * Creates the server.
 * @param {string} buildDir - The build directory.
 * @returns {import('http').Server}
 */
export function createBuildServer(buildDir) {
	const root = path.resolve(buildDir);
	return createServer((request, response) => {
		let pathname;
		try {
			({ pathname } = new URL(request.url ?? '/', 'http://localhost'));
		} catch {
			response.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
			response.end('Bad request');
			return;
		}
		const file = resolveFile(root, pathname);
		const notFound = path.join(root, '404.html');
		const target = file ?? (existsSync(notFound) ? notFound : null);

		if (!target) {
			response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
			response.end('Not found');
			return;
		}
		const stream = createReadStream(target);
		stream.on('error', () => {
			// An unreadable file: answer with an error before the headers, else cut the connection
			if (response.headersSent) {
				response.destroy();
			} else {
				response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
				response.end('Cannot read file');
			}
		});
		// Release the file when the client disconnects during the transfer
		response.on('close', () => stream.destroy());
		stream.on('open', () => {
			response.writeHead(file ? 200 : 404, {
				'content-type': contentTypes[path.extname(target)] ?? 'application/octet-stream'
			});
			stream.pipe(response);
		});
	});
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const buildDir = process.argv[2] ?? 'build';
	const port = Number(process.argv[3]) || 4173;
	if (!existsSync(path.join(buildDir, 'index.html'))) {
		console.error(`No index.html in ${buildDir}. Pass the build directory as the first argument.`);
		process.exit(1);
	}
	createBuildServer(buildDir).listen(port, '127.0.0.1', () => {
		console.log(`Serving ${path.resolve(buildDir)} at http://127.0.0.1:${port}/`);
	});
}
