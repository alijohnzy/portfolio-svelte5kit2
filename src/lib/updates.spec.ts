import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getPosts } from './posts.ts';
import { getUpdates, inlineMarkdown, updateDate } from './updates.ts';

describe('inlineMarkdown', () => {
	it('picks out bold, italics, code and https links', () => {
		expect(
			inlineMarkdown('**Format** turns off *notes*; see `PQ, CA` or [docs](https://x.dev).')
		).toEqual([
			{ kind: 'strong', text: 'Format' },
			{ kind: 'text', text: ' turns off ' },
			{ kind: 'em', text: 'notes' },
			{ kind: 'text', text: '; see ' },
			{ kind: 'code', text: 'PQ, CA' },
			{ kind: 'text', text: ' or ' },
			{ kind: 'link', text: 'docs', href: 'https://x.dev' },
			{ kind: 'text', text: '.' }
		]);
	});

	it('leaves underscores inside words and non-https links alone', () => {
		const text = 'Start it with JSC_useJIT=1 or see [this](javascript:alert(1))';
		expect(inlineMarkdown(text)).toEqual([{ kind: 'text', text }]);
	});
});

describe('updateDate', () => {
	it('formats a day or a month', () => {
		expect(updateDate('2026-11-15')).toBe('Nov 15, 2026');
		expect(updateDate('2026-12')).toBe('December 2026');
	});
});

describe('update feeds', () => {
	it('are well formed', () => {
		const posts = getPosts();
		for (const post of posts) {
			const feed = getUpdates(post.slug);
			if (!feed) continue;
			expect(feed.source).toMatch(/^https:\/\//);
			for (const update of feed.updates) {
				expect(update.title ?? update.version, post.slug).toBeTruthy();
				if (update.date) expect(update.date).toMatch(/^\d{4}-\d{2}(-\d{2})?$/);
			}
		}
		expect(existsSync('src/lib/updates')).toBe(true);
	});
});
