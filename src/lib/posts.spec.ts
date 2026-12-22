import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getPost, getPosts, groupPosts, period } from './posts.ts';

const posts = getPosts();

describe('post frontmatter', () => {
	it.each(posts.map((post) => [post.slug, post] as const))('%s is complete', (_, post) => {
		expect(post.title).toBeTruthy();
		expect(post.name).toBeTruthy();
		expect(post.type).toBeTruthy();
		expect(post.summary).toBeTruthy();
		expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
		expect(['project', 'work', 'education']).toContain(post.kind);
		for (const file of [post.img, post.thumb].filter(Boolean)) {
			expect(existsSync(`static/${file}`), `static/${file} exists`).toBe(true);
		}
		for (const link of [post.url, post.repo].filter(Boolean)) {
			expect(link).toMatch(/^https:\/\//);
		}
	});
});

describe('groupPosts', () => {
	it('puts every post in exactly one group', () => {
		const { featured, archive, experience } = groupPosts();
		const slugs = [...featured, ...archive, ...experience].map((post) => post.slug);
		expect(slugs.toSorted()).toEqual(posts.map((post) => post.slug).toSorted());
		expect(featured.every((post) => post.kind === 'project' && post.thumb)).toBe(true);
		expect(experience.every((post) => post.kind !== 'project')).toBe(true);
	});

	it('lists featured projects by a unique order', () => {
		const orders = groupPosts().featured.map((post) => post.order);
		expect(orders.every((order) => Number.isInteger(order))).toBe(true);
		expect(orders).toEqual(orders.toSorted((a, b) => a! - b!));
		expect(new Set(orders).size).toBe(orders.length);
	});
});

describe('getPost', () => {
	it('links each post to its neighbours by date', () => {
		const [newest, second] = posts;
		const post = getPost(second.slug);
		expect(post?.newer?.slug).toBe(newest.slug);
		expect(getPost(newest.slug)?.newer).toBeUndefined();
	});

	it('returns undefined for an unknown slug', () => {
		expect(getPost('no-such-post')).toBeUndefined();
	});
});

describe('period', () => {
	it('spans the years of a finished job', () => {
		expect(period({ date: '2021-08-01', end: '2024-04-01' })).toBe('2021–2024');
		expect(period({ date: '2018-06-12' })).toBe('2018');
	});
});
