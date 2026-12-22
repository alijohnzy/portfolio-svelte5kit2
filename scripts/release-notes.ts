/*
 * Turns the places apps publish their updates into `Update` entries: GitHub release notes,
 * a Keep a Changelog CHANGELOG.md, and the `WHATS_NEW` list some apps keep in their source.
 * Pure functions, so scripts/release-notes.spec.ts can test them; sync-updates.ts does the I/O.
 */
import ts from 'typescript';
import type { Update } from '../src/lib/updates.ts';

type Notes = Pick<Update, 'summary' | 'sections'>;

/** Headings whose sections are about getting the app, not about what changed. */
const skippedHeading = /^(downloads?|install(ation)?|assets|checksums?)\b/i;

/**
 * Reads Markdown release notes: `###` headings become sections, top-level bullets become
 * items (with wrapped lines joined), and the first paragraph before any of them is the
 * summary. Code blocks, tables, nested bullets and Download sections are left out.
 */
export function parseNotes(markdown: string): Notes {
	const sections: Update['sections'] = [];
	const summary: string[] = [];
	// The summary is the first paragraph, if it comes before any heading or bullet.
	let summaryDone = false;
	let downloadParagraph = false;
	let skipLevel = 0;
	let inFence = false;
	let item: string[] | undefined;

	const current = () => {
		if (!sections.length) sections.push({ title: '', items: [] });
		return sections[sections.length - 1];
	};
	const endItem = () => {
		if (item) current().items.push(item.join(' '));
		item = undefined;
	};

	for (const line of markdown.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
		if (/^\s*(```|~~~)/.test(line)) {
			endItem();
			inFence = !inFence;
			continue;
		}
		if (inFence) continue;

		const heading = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line);
		if (heading) {
			endItem();
			summaryDone = true;
			const level = heading[1].length;
			if (skipLevel && level > skipLevel) continue;
			skipLevel = skippedHeading.test(heading[2]) ? level : 0;
			if (!skipLevel) sections.push({ title: heading[2], items: [] });
			continue;
		}
		if (skipLevel) continue;

		const bullet = /^[-*+]\s+(.*)$/.exec(line);
		if (bullet) {
			endItem();
			summaryDone = true;
			item = [bullet[1].trim()];
		} else if (/^\s+[-*+]\s/.test(line) || /^\s*\|/.test(line)) {
			endItem();
		} else if (item && /^\s+\S/.test(line)) {
			item.push(line.trim());
		} else if (!line.trim()) {
			endItem();
			if (summary.length) summaryDone = true;
			downloadParagraph = false;
		} else {
			endItem();
			// "Download X below, then…" explains installing, not what changed.
			if (!summary.length && /^download\b/i.test(line.trim())) downloadParagraph = true;
			if (!summaryDone && !downloadParagraph) summary.push(line.trim());
		}
	}
	endItem();

	return {
		...(summary.length > 0 && { summary: summary.join(' ') }),
		sections: sections.filter((section) => section.items.length)
	};
}

/** A release as the GitHub REST API returns it. */
export type GitHubRelease = {
	name: string | null;
	tag_name: string;
	body: string | null;
	html_url: string;
	published_at: string | null;
	draft: boolean;
	prerelease: boolean;
};

/** `### 1.7.3` or `### 1.7.4: hide notes`: a version heading inside a release's notes. */
const versionHeading = /^#{2,4}[ \t]+v?(\d+\.\d+(?:\.\d+)?)\b[ \t:–—-]*(.*?)[ \t]*$/gm;

function capitalise(text: string): string {
	return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Orders "1.10.0" after "1.9.2"; anything after the numbers is compared as text. */
function compareVersions(a = '', b = ''): number {
	return a.localeCompare(b, 'en', { numeric: true });
}

/**
 * Turns GitHub releases into updates, newest first. Notes that list several versions under
 * their own headings are split into one update per version, so cumulative notes don't repeat:
 * each version keeps the notes, date and link of the first release that mentions it.
 */
export function releasesToUpdates(releases: GitHubRelease[], appName: string): Update[] {
	const updates = new Map<string, Update>();
	const published = releases
		.filter((release) => !release.draft && !release.prerelease)
		.toSorted((a, b) => (a.published_at ?? '').localeCompare(b.published_at ?? ''));

	for (const release of published) {
		const date = release.published_at?.slice(0, 10);
		const body = release.body ?? '';
		const headings = [...body.matchAll(versionHeading)];

		if (!headings.length) {
			const name = (release.name ?? '').replace(appName, '').trim();
			const version = name || release.tag_name.replace(/^v(?=\d)/, '');
			if (!updates.has(version))
				updates.set(version, { date, version, ...parseNotes(body), url: release.html_url });
			continue;
		}

		headings.forEach((heading, i) => {
			const [, version, title] = heading;
			if (updates.has(version)) return;
			const end = headings[i + 1]?.index ?? body.length;
			updates.set(version, {
				date,
				version,
				...(title ? { title: capitalise(title) } : {}),
				...parseNotes(body.slice(heading.index + heading[0].length, end)),
				url: release.html_url
			});
		});
	}

	return [...updates.values()]
		.filter((update) => update.sections.length || update.summary)
		.sort(
			(a, b) => (b.date ?? '').localeCompare(a.date ?? '') || compareVersions(b.version, a.version)
		);
}

/**
 * Reads a Keep a Changelog file: each `## [version] - date` heading is an update. The
 * Unreleased section is left out.
 */
export function changelogToUpdates(markdown: string): Update[] {
	const headings = [...markdown.matchAll(/^##\s+\[?([^\]\s]+)\]?(.*)$/gm)];
	return headings
		.map((heading, i): Update | undefined => {
			const [, version, rest] = heading;
			if (/^unreleased$/i.test(version)) return undefined;
			const end = headings[i + 1]?.index ?? markdown.length;
			const date = /\d{4}-\d{2}-\d{2}/.exec(rest)?.[0];
			return {
				...(date ? { date } : {}),
				version: version.replace(/^v(?=\d)/, ''),
				...parseNotes(markdown.slice(heading.index + heading[0].length, end))
			};
		})
		.filter((update): update is Update => !!update?.sections.length);
}

type Literal = string | number | boolean | null | Literal[] | { [key: string]: Literal };

/** The value of a literal expression; throws on anything that would need running the code. */
function literal(node: ts.Expression): Literal {
	if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
	if (ts.isNumericLiteral(node)) return Number(node.text);
	if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
	if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
	if (node.kind === ts.SyntaxKind.NullKeyword) return null;
	if (
		ts.isParenthesizedExpression(node) ||
		ts.isAsExpression(node) ||
		ts.isSatisfiesExpression(node)
	)
		return literal(node.expression);
	if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
	if (ts.isObjectLiteralExpression(node)) {
		const object: Record<string, Literal> = {};
		for (const property of node.properties) {
			if (!ts.isPropertyAssignment(property) || ts.isComputedPropertyName(property.name))
				throw new Error(`Unsupported property: ${property.getText()}`);
			object[property.name.text] = literal(property.initializer);
		}
		return object;
	}
	throw new Error(`Not a literal: ${node.getText()}`);
}

/** Reads `export const <name> = [...]` from TypeScript source without running it. */
export function readLiteralExport(source: string, name: string): Literal {
	const file = ts.createSourceFile('source.ts', source, ts.ScriptTarget.Latest, true);
	for (const statement of file.statements) {
		if (!ts.isVariableStatement(statement)) continue;
		for (const declaration of statement.declarationList.declarations) {
			if (ts.isIdentifier(declaration.name) && declaration.name.text === name) {
				if (!declaration.initializer) break;
				return literal(declaration.initializer);
			}
		}
	}
	throw new Error(`No export named ${name}`);
}

type WhatsNewEntry = {
	version: string;
	label?: string;
	headline: string;
	summary?: string;
	sections: {
		title: string;
		bullets?: string[];
		subsections?: { title: string; bullets: string[] }[];
	}[];
};

const monthNames = [
	'january',
	'february',
	'march',
	'april',
	'may',
	'june',
	'july',
	'august',
	'september',
	'october',
	'november',
	'december'
];

/** "December 2026" → "2026-12". */
function monthOf(label: string | undefined): string | undefined {
	const match = /([a-z]+)\s+(\d{4})/i.exec(label ?? '');
	const month = match ? monthNames.indexOf(match[1].toLowerCase()) : -1;
	return match && month >= 0 ? `${match[2]}-${String(month + 1).padStart(2, '0')}` : undefined;
}

/**
 * Reads the `WHATS_NEW` release notes an app keeps in `src/lib/whats-new-content.ts` (the
 * list its own What's new panel and landing page show). Subsections become sections.
 */
export function whatsNewToUpdates(source: string): Update[] {
	const entries = readLiteralExport(source, 'WHATS_NEW') as WhatsNewEntry[];
	return entries.map((entry) => {
		const date = monthOf(entry.label);
		return {
			...(date ? { date } : {}),
			version: entry.version,
			title: entry.headline,
			...(entry.summary ? { summary: entry.summary } : {}),
			sections: entry.sections
				.flatMap((section) => [
					{ title: section.title, items: section.bullets ?? [] },
					...(section.subsections ?? []).map((sub) => ({ title: sub.title, items: sub.bullets }))
				])
				.filter((section) => section.items.length)
		};
	});
}
