import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createBuildServer, resolveFile } from './serveBuild.mjs';

/** @type {string} */
let root;
/** @type {import('http').Server} */
let server;
/** @type {string} */
let origin;

beforeAll(async () => {
	root = mkdtempSync(path.join(tmpdir(), 'sgb-serve-'));
	mkdirSync(path.join(root, 'blog'));
	writeFileSync(path.join(root, 'index.html'), 'home');
	writeFileSync(path.join(root, 'blog.html'), 'blog list');
	writeFileSync(path.join(root, 'blog', 'a-post.html'), 'post');
	writeFileSync(path.join(root, '404.html'), 'not found page');
	writeFileSync(path.join(root, 'robots.txt'), 'User-agent: *');
	server = createBuildServer(root);
	await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(undefined)));
	const { port } = /** @type {import('net').AddressInfo} */ (server.address());
	origin = `http://127.0.0.1:${port}`;
});

afterAll(() => {
	server.close();
	rmSync(root, { recursive: true, force: true });
});

describe('resolveFile', () => {
	it('finds <path>.html for a URL without extension', () => {
		expect(resolveFile(root, '/blog')).toBe(path.join(root, 'blog.html'));
		expect(resolveFile(root, '/blog/a-post')).toBe(path.join(root, 'blog', 'a-post.html'));
	});

	it('refuses a path outside the build directory', () => {
		expect(resolveFile(root, '/../package.json')).toBeNull();
		expect(resolveFile(root, '/%2e%2e/package.json')).toBeNull();
	});
});

describe('build server', () => {
	it('serves clean URLs with status 200', async () => {
		const response = await fetch(`${origin}/blog`);
		expect(response.status).toBe(200);
		expect(await response.text()).toBe('blog list');
		expect(await (await fetch(`${origin}/`)).text()).toBe('home');
	});

	it('serves an unknown URL as 404.html with status 404', async () => {
		const response = await fetch(`${origin}/missing`);
		expect(response.status).toBe(404);
		expect(await response.text()).toBe('not found page');
	});

	it('sets the content type from the extension', async () => {
		const response = await fetch(`${origin}/robots.txt`);
		expect(response.headers.get('content-type')).toContain('text/plain');
	});
});
