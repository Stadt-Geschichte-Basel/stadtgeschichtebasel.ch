import { execFileSync } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseStringPromise } from 'xml2js';

/**
 * Makes the portal website archive. See ARCHIVE.md.
 *
 * Step 1, before the build: node src/lib/archiveInputs.mjs --fetch-agenda
 *   Fetches the Agendabasel export once and checks it. Only a valid and recent export
 *   is written to archive/agendabasel-export.xml. The build then reads this file through AGENDA_XML_FILE.
 * Step 2, after the build: node src/lib/archiveInputs.mjs [--no-agenda]
 *   Writes archive/sgb-portal-archive.tar.gz and archive/sgb-portal-archive.tar.gz.sha256.
 *   The archive holds build/, src/pages, src/posts, static/files, archive/agendabasel-export.xml,
 *   ARCHIVE.md, PROVENANCE.txt and SHA256SUMS in the folder sgb-portal-archive/.
 *   All checks run before any output is written. At the end, the script unpacks the archive and checks it.
 *   Pass --no-agenda only if the build no longer reads the agenda.
 * The release archive comes from CI (workflow archive.yml), because a local build environment can differ
 * from the defined software state.
 */

const outDir = 'archive';
const name = 'sgb-portal-archive';
export const agendaFile = path.join(outDir, 'agendabasel-export.xml');
const agendaUrl = 'https://agendabasel.ch/xmlexport/kzexport-basel.xml';
const inputDirs = ['src/pages', 'src/posts', 'static/files'];

/**
 * Runs a command and returns its trimmed output.
 * @param {string} command
 * @param {Array<string>} args
 * @param {import('child_process').ExecFileSyncOptions} [options]
 * @returns {string}
 */
function run(command, args, options = {}) {
	return String(execFileSync(command, args, { encoding: 'utf8', ...options })).trim();
}

/**
 * Lists the files below a directory, as paths relative to it.
 * @param {string} dir
 * @returns {Array<string>}
 */
function listFiles(dir) {
	return fs
		.readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)));
}

/**
 * Calculates the SHA-256 checksum of a file.
 * @param {string} file
 * @returns {string}
 */
function sha256(file) {
	return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/**
 * Checks an Agendabasel export. It applies the same 14-day rule as src/routes/agenda.json/+server.js
 * applies to the live export. The build skips that rule when it reads AGENDA_XML_FILE, so this check replaces it.
 * @param {string} xml - The export.
 * @param {Date} [now] - The time to compare with.
 * @returns {Promise<Date>} The date of the export (ExportFileLastUpdate).
 * @throws {Error} If the export is not an Agendabasel export or is older than 14 days.
 */
export async function checkAgendaXml(xml, now = new Date()) {
	if (!xml.includes('<kdz:exportActivities')) {
		throw new Error('the file is not an Agendabasel export');
	}
	const data = await parseStringPromise(xml);
	const lastUpdate = new Date(data?.['kdz:exportActivities']?.ExportFileLastUpdate?.[0]);
	if (Number.isNaN(lastUpdate.getTime())) {
		throw new Error('the export has no valid ExportFileLastUpdate');
	}
	if ((now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24) > 14) {
		throw new Error(`the export is older than 2 weeks (${lastUpdate.toISOString()})`);
	}
	if (!data['kdz:exportActivities'].Activities?.[0]) {
		throw new Error('the export has no activities');
	}
	return lastUpdate;
}

/**
 * Fetches the Agendabasel export, checks it and writes it to archive/agendabasel-export.xml.
 * It writes nothing if a check fails.
 */
async function fetchAgenda() {
	let xml;
	let lastUpdate;
	try {
		const response = await fetch(agendaUrl, { signal: AbortSignal.timeout(30_000) });
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		xml = await response.text();
		lastUpdate = await checkAgendaXml(xml);
	} catch (error) {
		throw new Error(
			`Could not use the Agendabasel export from ${agendaUrl} (${error instanceof Error ? error.message : error}). Nothing was written.`
		);
	}
	fs.mkdirSync(outDir, { recursive: true });
	const temp = `${agendaFile}.tmp`;
	fs.writeFileSync(temp, xml);
	fs.renameSync(temp, agendaFile);
	console.log(`Wrote ${agendaFile} (export of ${lastUpdate.toISOString()})`);
}

/**
 * Finds the command that checks SHA-256 sums: sha256sum on Linux, shasum -a 256 on macOS.
 * @returns {Array<string>}
 */
function sumCommand() {
	try {
		execFileSync('sha256sum', ['--version'], { stdio: 'ignore' });
		return ['sha256sum'];
	} catch {
		return ['shasum', '-a', '256'];
	}
}

/**
 * Returns the first line of a command's version output, or "unknown".
 * @param {string} command
 * @returns {string}
 */
function version(command) {
	try {
		return run(command, ['--version']).split('\n')[0];
	} catch {
		return 'unknown';
	}
}

/**
 * Writes the website archive and its .sha256 file to archive/ and checks them.
 * @param {boolean} useAgenda - False if the build no longer reads the agenda.
 */
async function packArchive(useAgenda) {
	// All checks run before any output is written, so that a failure keeps earlier outputs intact.
	for (const dir of inputDirs) {
		if (
			!fs.existsSync(dir) ||
			listFiles(dir).filter((f) => !path.basename(f).startsWith('.')).length === 0
		) {
			throw new Error(`${dir} is empty. Run "pnpm run build" first, so that the CMS inputs exist.`);
		}
	}
	if (!fs.existsSync('build/index.html')) {
		throw new Error('build/index.html is missing. Build the site first.');
	}
	const pdfs = listFiles('static/files').filter((file) => file.toLowerCase().endsWith('.pdf'));
	const missing = pdfs.filter((pdf) => !fs.existsSync(path.join('build/files', pdf)));
	if (missing.length > 0) {
		throw new Error(
			`The rendered website in build/ lacks ${missing.length} PDF file(s), for example ${missing[0]}. Run the build again.`
		);
	}
	if (useAgenda) {
		if (!fs.existsSync(agendaFile)) {
			throw new Error(`${agendaFile} is missing. Run "pnpm run archive:agenda" before the build.`);
		}
		// The 14-day rule applied when the file was fetched. Here only the format is checked again.
		if (!fs.readFileSync(agendaFile, 'utf8').includes('<kdz:exportActivities')) {
			throw new Error(`${agendaFile} is not an Agendabasel export.`);
		}
	}
	if (run('git', ['status', '--porcelain', '--untracked-files=no']) !== '') {
		console.warn('Warning: the working tree has uncommitted changes.');
	}

	const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'sgb-portal-stage-'));
	try {
		const root = path.join(stage, name);
		for (const dir of ['build', ...inputDirs, ...(useAgenda ? [agendaFile] : [])]) {
			fs.cpSync(dir, path.join(root, dir), { recursive: true });
		}
		fs.copyFileSync('ARCHIVE.md', path.join(root, 'ARCHIVE.md'));

		const env = process.env;
		const runner = env.GITHUB_ACTIONS
			? `${env.ImageOS ?? 'unknown'} ${env.ImageVersion ?? ''}`.trim()
			: 'local';
		const provenance = [
			`repository: ${env.GITHUB_REPOSITORY ?? run('git', ['config', '--get', 'remote.origin.url'])}`,
			`release tag: ${env.RELEASE_TAG || run('git', ['describe', '--tags', '--always'])}`,
			`commit: ${run('git', ['rev-parse', 'HEAD'])}`,
			`CI run: ${env.GITHUB_RUN_ID ? `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}` : 'local build'}`,
			`created (UTC): ${new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')}`,
			`tools: Node ${process.version}, pnpm ${version('pnpm')}, runner image ${runner}`,
			`upstream sources: Hypotheses REST API https://sgb.hypotheses.org/wp-json/wp/v2 (posts, pages, categories, media) and files https://sgb.hypotheses.org/files/; Agendabasel XML ${useAgenda ? agendaUrl : '(not used)'}; GitHub API https://api.github.com (contributors on /credits)`
		];
		fs.writeFileSync(path.join(root, 'PROVENANCE.txt'), provenance.join('\n') + '\n');

		// SHA256SUMS lists all other files. It is written after PROVENANCE.txt.
		const sums = listFiles(root)
			.sort()
			.map((file) => `${sha256(path.join(root, file))}  ./${file.split(path.sep).join('/')}`);
		fs.writeFileSync(path.join(root, 'SHA256SUMS'), sums.join('\n') + '\n');

		fs.mkdirSync(outDir, { recursive: true });
		const archive = path.join(outDir, `${name}.tar.gz`);
		run('tar', ['-czf', path.resolve(archive), '-C', stage, name], {
			env: { ...env, COPYFILE_DISABLE: '1' }
		});
		fs.writeFileSync(`${archive}.sha256`, `${sha256(archive)}  ${name}.tar.gz\n`);
		console.log(provenance.join('\n'));
		console.log(`${sums.length} files in the archive, ${pdfs.length} PDFs in static/files`);
	} finally {
		fs.rmSync(stage, { recursive: true, force: true });
	}
	checkArchive(useAgenda);
}

/**
 * Checks the finished archive: the external checksum, the unpacked files and the internal checksums.
 * @param {boolean} useAgenda
 */
function checkArchive(useAgenda) {
	const sum = sumCommand();
	run(sum[0], [...sum.slice(1), '-c', `${name}.tar.gz.sha256`], { cwd: outDir });
	const check = fs.mkdtempSync(path.join(os.tmpdir(), 'sgb-portal-check-'));
	try {
		run('tar', ['-xzf', path.resolve(outDir, `${name}.tar.gz`), '-C', check]);
		const root = path.join(check, name);
		run(sum[0], [...sum.slice(1), '-c', '--quiet', 'SHA256SUMS'], { cwd: root });
		const required = [
			'ARCHIVE.md',
			'PROVENANCE.txt',
			'SHA256SUMS',
			'build/index.html',
			'build/404.html',
			...inputDirs,
			...(useAgenda ? [agendaFile] : [])
		];
		for (const file of required) {
			if (!fs.existsSync(path.join(root, file))) throw new Error(`Missing in the archive: ${file}`);
		}
	} finally {
		fs.rmSync(check, { recursive: true, force: true });
	}
	console.log(`Wrote and checked ${path.join(outDir, `${name}.tar.gz`)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	try {
		if (process.argv.includes('--fetch-agenda')) {
			await fetchAgenda();
		} else {
			await packArchive(!process.argv.includes('--no-agenda'));
		}
	} catch (error) {
		console.error(error instanceof Error ? error.message : error);
		process.exit(1);
	}
}
