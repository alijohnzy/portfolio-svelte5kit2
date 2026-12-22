import { describe, expect, it } from 'vitest';
import {
	changelogToUpdates,
	parseNotes,
	readLiteralExport,
	releasesToUpdates,
	whatsNewToUpdates,
	type GitHubRelease
} from './release-notes.ts';

const release = (overrides: Partial<GitHubRelease>): GitHubRelease => ({
	name: null,
	tag_name: 'v1.0.0',
	body: '',
	html_url: 'https://github.com/o/r/releases/tag/v1.0.0',
	published_at: '2026-01-01T00:00:00Z',
	draft: false,
	prerelease: false,
	...overrides
});

describe('parseNotes', () => {
	it('groups bullets under headings and drops the download section', () => {
		const notes = parseNotes(
			[
				"## What's new in build 50",
				'',
				'### Features',
				'- One',
				'- Two that wraps',
				'  onto a second line',
				'  - a nested bullet',
				'',
				'### Fixes',
				'- Three',
				'',
				'## Download',
				'',
				'Build from `main`.',
				'| platform | file |',
				'- not a note'
			].join('\n')
		);
		expect(notes).toEqual({
			sections: [
				{ title: 'Features', items: ['One', 'Two that wraps onto a second line'] },
				{ title: 'Fixes', items: ['Three'] }
			]
		});
	});

	it('takes the first paragraph as the summary, unless it is about downloading', () => {
		expect(parseNotes('Validated on a real app.\nTwo lines.\n\n- Item').summary).toBe(
			'Validated on a real app. Two lines.'
		);
		expect(parseNotes('Download the file below.\n\n- Item').summary).toBeUndefined();
	});

	it('skips code blocks', () => {
		expect(parseNotes('- Item\n```js\n- not an item\n```').sections[0].items).toEqual(['Item']);
	});
});

describe('releasesToUpdates', () => {
	it('names each release by its name without the app name', () => {
		const [update] = releasesToUpdates(
			[release({ name: 'WowUpNight 2.25.4 (build 50)', body: '### Fixes\n- A fix' })],
			'WowUpNight'
		);
		expect(update).toMatchObject({ version: '2.25.4 (build 50)', date: '2026-01-01' });
		expect(update.sections).toEqual([{ title: 'Fixes', items: ['A fix'] }]);
	});

	it('splits cumulative notes by version and keeps each version from its first release', () => {
		const older = release({
			tag_name: 'v1.1.0',
			published_at: '2026-01-01T00:00:00Z',
			html_url: 'old',
			body: '### 1.1.0\n- Original note'
		});
		const newer = release({
			tag_name: 'v1.2.0',
			published_at: '2026-02-01T00:00:00Z',
			html_url: 'new',
			body: 'Download it below.\n\n### 1.2.0: hide notes\n- New\n\n### 1.1.0\n- Repeated note'
		});
		expect(releasesToUpdates([newer, older], 'App')).toEqual([
			{
				date: '2026-02-01',
				version: '1.2.0',
				title: 'Hide notes',
				sections: [{ title: '', items: ['New'] }],
				url: 'new'
			},
			{
				date: '2026-01-01',
				version: '1.1.0',
				sections: [{ title: '', items: ['Original note'] }],
				url: 'old'
			}
		]);
	});

	it('leaves out drafts and pre-releases', () => {
		const notes = { body: '- Note' };
		expect(
			releasesToUpdates(
				[release({ ...notes, draft: true }), release({ ...notes, prerelease: true })],
				'App'
			)
		).toEqual([]);
	});
});

describe('changelogToUpdates', () => {
	it('reads Keep a Changelog versions and leaves out Unreleased', () => {
		const updates = changelogToUpdates(
			[
				'# Changelog',
				'',
				'## [Unreleased]',
				'- Not shipped',
				'',
				'## [0.2.0] — 2026-07-29',
				'',
				'A summary.',
				'',
				'### Fixed',
				'- A bug',
				'',
				'## [0.1.0] - Initial Release',
				'### Added',
				'- Everything'
			].join('\n')
		);
		expect(updates).toEqual([
			{
				date: '2026-07-29',
				version: '0.2.0',
				summary: 'A summary.',
				sections: [{ title: 'Fixed', items: ['A bug'] }]
			},
			{ version: '0.1.0', sections: [{ title: 'Added', items: ['Everything'] }] }
		]);
	});
});

describe('whatsNewToUpdates', () => {
	const source = `
		import type { PanelId } from '$lib/stores/panelLayout.svelte';
		export const WHATS_NEW: WhatsNewEntry[] = [
			{
				version: '2.190.0',
				label: 'December 2026',
				headline: 'Fill Your Event',
				summary: 'Events on the front page.',
				sections: [
					{ title: 'Your events', bullets: ['One', \`Two\`] },
					{ title: 'Empty', subsections: [{ title: 'Sub', bullets: ['Three'] }] }
				]
			}
		];`;

	it('reads the list without running it', () => {
		expect(whatsNewToUpdates(source)).toEqual([
			{
				date: '2026-12',
				version: '2.190.0',
				title: 'Fill Your Event',
				summary: 'Events on the front page.',
				sections: [
					{ title: 'Your events', items: ['One', 'Two'] },
					{ title: 'Sub', items: ['Three'] }
				]
			}
		]);
	});

	it('refuses anything that is not a plain value', () => {
		expect(() => readLiteralExport('export const WHATS_NEW = [run()];', 'WHATS_NEW')).toThrow(
			/Not a literal/
		);
	});
});
