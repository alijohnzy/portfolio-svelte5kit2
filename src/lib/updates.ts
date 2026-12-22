/*
 * App updates shown on project pages. `bun run updates` (scripts/sync-updates.ts) writes one
 * JSON file per app into src/lib/updates/, from wherever that app publishes its notes.
 */

/** One release or changelog entry, newest first in a feed. */
export type Update = {
	/** `YYYY-MM-DD`, or `YYYY-MM` when the source only gives the month. */
	date?: string;
	version?: string;
	/** A headline; when there is none the version is shown instead. */
	title?: string;
	summary?: string;
	/** Groups of notes, such as "Fixes"; a section with an empty title has no header. */
	sections: { title: string; items: string[] }[];
	/** Where this entry's own notes are published. */
	url?: string;
};

export type UpdateFeed = {
	/** Where all of the app's updates can be read. */
	source: string;
	updates: Update[];
};

const feeds = import.meta.glob<UpdateFeed>('/src/lib/updates/*.json', {
	eager: true,
	import: 'default'
});

/** The feed for a post, or `undefined` when the app has no updates. */
export function getUpdates(slug: string): UpdateFeed | undefined {
	const feed = feeds[`/src/lib/updates/${slug}.json`];
	return feed?.updates.length ? feed : undefined;
}

const months = new Intl.DateTimeFormat('en-US', {
	month: 'long',
	year: 'numeric',
	timeZone: 'UTC'
});
const days = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	year: 'numeric',
	timeZone: 'UTC'
});

/** "Nov 15, 2026" for a day, "December 2026" for a month. */
export function updateDate(date: string): string {
	return date.length === 7 ? months.format(new Date(`${date}-01`)) : days.format(new Date(date));
}

export type Inline =
	| { kind: 'text' | 'strong' | 'em' | 'code'; text: string }
	| { kind: 'link'; text: string; href: string };

const inlinePattern =
	/\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\((https:\/\/[^)\s]+)\)|(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])|(?<!\w)_([^_\s][^_]*?)_(?!\w)/g;

/**
 * Splits a line of release notes into plain text and the bits of Markdown they use: bold,
 * italics, code and https links. Anything else stays as written.
 */
export function inlineMarkdown(line: string): Inline[] {
	const parts: Inline[] = [];
	let last = 0;
	for (const match of line.matchAll(inlinePattern)) {
		if (match.index > last) parts.push({ kind: 'text', text: line.slice(last, match.index) });
		const [, strong, code, linkText, href, star, underscore] = match;
		if (strong !== undefined) parts.push({ kind: 'strong', text: strong });
		else if (code !== undefined) parts.push({ kind: 'code', text: code });
		else if (href !== undefined) parts.push({ kind: 'link', text: linkText, href });
		else parts.push({ kind: 'em', text: star ?? underscore });
		last = match.index + match[0].length;
	}
	if (last < line.length) parts.push({ kind: 'text', text: line.slice(last) });
	return parts;
}
