/*
 * bun run updates
 *
 * Pulls each app's update notes from wherever the app publishes them and writes
 * src/lib/updates/<slug>.json, which its project page shows. A post opts in with an `updates`
 * line in its frontmatter:
 *
 *   updates: 'releases'     GitHub releases of the post's `repo`
 *   updates: 'changelog'    CHANGELOG.md (Keep a Changelog) at the root of `repo`
 *   updates: 'whats-new'    the WHATS_NEW list in src/lib/whats-new-content.ts of `repo`
 *
 * Add `:owner/name` to read another repository, such as a private one the post doesn't link
 * to: `updates: 'whats-new:alijohnzy/wowsu'`. GitHub is read through the `gh` CLI, so private
 * repositories work when you are signed in with `gh auth login`.
 *
 * A post without `updates` is left alone, so a feed written by hand in src/lib/updates/ stays.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import prettier from 'prettier';
import type { Update, UpdateFeed } from '../src/lib/updates.ts';
import {
	changelogToUpdates,
	releasesToUpdates,
	whatsNewToUpdates,
	type GitHubRelease
} from './release-notes.ts';

/** How many of the newest updates each feed keeps. */
const LIMIT = 8;
const POSTS = 'src/lib/posts';
const FEEDS = 'src/lib/updates';

function gh(path: string, raw = false): string {
	const args = ['api', path, ...(raw ? ['-H', 'Accept: application/vnd.github.raw'] : [])];
	return execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
}

/** The value of a one-line `key: 'value'` in a post's frontmatter. */
function field(frontmatter: string, key: string): string | undefined {
	const match = new RegExp(`^${key}:\\s*(?:'((?:[^']|'')*)'|"([^"]*)"|(\\S.*?))\\s*$`, 'm').exec(
		frontmatter
	);
	return match ? (match[1]?.replaceAll("''", "'") ?? match[2] ?? match[3]) : undefined;
}

function fetchFeed(frontmatter: string, spec: string): UpdateFeed {
	const [kind, other] = spec.split(':');
	const repo = other ?? /github\.com\/([^/]+\/[^/#?]+)/.exec(field(frontmatter, 'repo') ?? '')?.[1];
	if (!repo) throw new Error(`no repository: give the post a repo, or write ${kind}:owner/name`);

	let updates: Update[];
	let source: string;
	switch (kind) {
		case 'releases': {
			const releases = JSON.parse(gh(`repos/${repo}/releases?per_page=50`)) as GitHubRelease[];
			updates = releasesToUpdates(releases, field(frontmatter, 'name') ?? '');
			source = `https://github.com/${repo}/releases`;
			break;
		}
		case 'changelog':
			updates = changelogToUpdates(gh(`repos/${repo}/contents/CHANGELOG.md`, true));
			source = `https://github.com/${repo}/blob/HEAD/CHANGELOG.md`;
			break;
		case 'whats-new': {
			updates = whatsNewToUpdates(gh(`repos/${repo}/contents/src/lib/whats-new-content.ts`, true));
			// The notes live in the app's code; its landing page is where people read them.
			const url = field(frontmatter, 'url');
			if (!url) throw new Error('whats-new needs the post to have a url to link to');
			source = url;
			break;
		}
		default:
			throw new Error(`unknown updates source "${kind}"`);
	}
	return { source, updates: updates.slice(0, LIMIT) };
}

mkdirSync(FEEDS, { recursive: true });
let failed = 0;
for (const file of readdirSync(POSTS).filter((name) => name.endsWith('.svx'))) {
	const slug = basename(file, '.svx');
	const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(
		readFileSync(`${POSTS}/${file}`, 'utf8')
	)?.[1];
	const spec = frontmatter && field(frontmatter, 'updates');
	if (!spec) continue;

	try {
		const feed = fetchFeed(frontmatter, spec);
		const path = `${FEEDS}/${slug}.json`;
		const options = await prettier.resolveConfig(path);
		writeFileSync(
			path,
			await prettier.format(JSON.stringify(feed), { ...options, filepath: path })
		);
		const latest = feed.updates[0];
		console.log(
			`${slug}: ${feed.updates.length} updates from ${spec}` +
				(latest ? `, latest ${latest.version ?? ''} ${latest.date ?? ''}` : '')
		);
	} catch (error) {
		failed++;
		console.error(`${slug}: ${spec} failed, kept the old file. ${(error as Error).message}`);
	}
}
process.exitCode = failed ? 1 : 0;
