import { execFileSync } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';

/**
 * Packs the final accepted build and its inputs for long-term preservation.
 * It writes these files to `archive/`, which Git ignores:
 * - `sgb-portal-inputs-<commit>.tar.gz`: `src/pages`, `src/posts`, `static/files` and the Agendabasel export
 * - `sgb-portal-site-<commit>.tar.gz`: `build/`, the rendered website (only if `build/` exists)
 * - `MANIFEST.json` and `SHA256SUMS`: the commit, versions, counts and checksums
 * Run it after `pnpm run build`, on a clean checkout of the accepted tag. See docs/ARCHIVE.md.
 * The script stops before it writes any file if the Agendabasel export is not available or not usable.
 * Pass --no-agenda if the build no longer reads the agenda.
 * It checks that the rendered website holds every PDF of the downloaded media.
 * The release archive comes from CI (workflow `archive.yml`), because the local build environment can differ
 * from the defined software state. The manifest records where the archive was made.
 * Usage: node src/lib/archiveInputs.mjs [--no-agenda]
 */

const outDir = 'archive';
const agendaFile = path.join(outDir, 'agendabasel-export.xml');
const agendaUrl = 'https://agendabasel.ch/xmlexport/kzexport-basel.xml';

/**
 * Runs a command and returns its trimmed output.
 * @param {string} command
 * @param {Array<string>} args
 * @returns {string}
 */
function run(command, args) {
	return execFileSync(command, args, { encoding: 'utf8' }).trim();
}

/**
 * Counts the files below a directory, without dot files.
 * @param {string} dir
 * @returns {number}
 */
function countFiles(dir) {
	return fs
		.readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile() && !entry.name.startsWith('.')).length;
}

/**
 * Lists the PDF files below a directory, as paths relative to it.
 * @param {string} dir
 * @returns {Array<string>}
 */
function listPdfs(dir) {
	return fs
		.readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.pdf'))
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
 * Writes a gzip-compressed tar archive.
 * @param {string} file - Path of the archive.
 * @param {Array<string>} paths - Paths to pack, relative to the repository root.
 */
function pack(file, paths) {
	run('tar', ['-czf', file, ...paths]);
}

const inputDirs = ['src/pages', 'src/posts', 'static/files'];
for (const dir of inputDirs) {
	if (!fs.existsSync(dir) || countFiles(dir) === 0) {
		console.error(`${dir} is empty. Run "pnpm run build" first, so that the CMS inputs exist.`);
		process.exit(1);
	}
}

// The rendered website must hold every PDF of the downloaded media. Check this before any output is written.
const inputPdfs = listPdfs('static/files');
if (fs.existsSync('build/index.html')) {
	const missing = inputPdfs.filter((pdf) => !fs.existsSync(path.join('build/files', pdf)));
	if (missing.length > 0) {
		console.error(
			`The rendered website in build/ lacks ${missing.length} PDF file(s), for example ${missing[0]}. Nothing was written. Run "pnpm run build" again.`
		);
		process.exit(1);
	}
}

// The agenda is the only input that the build fetches at build time and that the bundle cannot read from the CMS.
// Fetch and check it before any output is written, so that a failure keeps earlier outputs intact.
const useAgenda = !process.argv.includes('--no-agenda');
let agendaXml = '';
if (useAgenda) {
	try {
		const response = await fetch(agendaUrl, { signal: AbortSignal.timeout(30_000) });
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		agendaXml = await response.text();
		if (!agendaXml.includes('<kdz:exportActivities')) {
			throw new Error('the response is not an Agendabasel export');
		}
	} catch (error) {
		console.error(
			`Could not save the Agendabasel export (${error.message}). Nothing was written. Retry, or pass --no-agenda if the build no longer reads the agenda.`
		);
		process.exit(1);
	}
}

fs.mkdirSync(outDir, { recursive: true });

const commit = run('git', ['rev-parse', '--short=12', 'HEAD']);
const dirty = run('git', ['status', '--porcelain', '--untracked-files=no']) !== '';
if (dirty) console.warn('Warning: the working tree has uncommitted changes.');

if (useAgenda) {
	fs.writeFileSync(agendaFile, agendaXml);
} else {
	fs.rmSync(agendaFile, { force: true });
}
const agendaSaved = useAgenda;

const inputsArchive = path.join(outDir, `sgb-portal-inputs-${commit}.tar.gz`);
pack(inputsArchive, [...inputDirs, ...(agendaSaved ? [agendaFile] : [])]);

const archives = [inputsArchive];
const hasBuild = fs.existsSync('build/index.html');
if (hasBuild) {
	const siteArchive = path.join(outDir, `sgb-portal-site-${commit}.tar.gz`);
	pack(siteArchive, ['build']);
	archives.push(siteArchive);
} else {
	console.warn('Warning: build/ does not exist, so the rendered website is not packed.');
}

const manifest = {
	createdAt: new Date().toISOString(),
	commit: run('git', ['rev-parse', 'HEAD']),
	describe: run('git', ['describe', '--tags', '--always']),
	workingTreeClean: !dirty,
	madeBy: process.env.GITHUB_ACTIONS ? 'ci' : 'local',
	ci: process.env.GITHUB_ACTIONS
		? {
				run: `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`,
				ref: process.env.GITHUB_REF,
				runnerImage: `${process.env.ImageOS ?? ''} ${process.env.ImageVersion ?? ''}`.trim()
			}
		: null,
	node: process.version,
	pnpm: run('pnpm', ['--version']),
	inputs: {
		pages: countFiles('src/pages'),
		posts: countFiles('src/posts'),
		files: countFiles('static/files'),
		pdfFiles: inputPdfs.length,
		agendaExportSaved: agendaSaved
	},
	renderedFiles: hasBuild ? countFiles('build') : null,
	archives: Object.fromEntries(
		archives.map((file) => [
			path.basename(file),
			{ bytes: fs.statSync(file).size, sha256: sha256(file) }
		])
	)
};
fs.writeFileSync(path.join(outDir, 'MANIFEST.json'), JSON.stringify(manifest, null, '\t') + '\n');

const sums = archives.map((file) => `${sha256(file)}  ${path.basename(file)}`).join('\n') + '\n';
fs.writeFileSync(path.join(outDir, 'SHA256SUMS'), sums);

console.log(JSON.stringify(manifest, null, '\t'));
