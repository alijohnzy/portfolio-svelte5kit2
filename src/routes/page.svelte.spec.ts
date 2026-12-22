import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { getPosts } from '#lib/posts.ts';
import Page from './+page.svelte';

describe('/+page.svelte', () => {
	it('links to every post', async () => {
		render(Page);

		const posts = getPosts();
		expect(posts.length).toBeGreaterThan(0);
		for (const post of posts) {
			await expect.element(page.getByRole('link', { name: post.title })).toBeInTheDocument();
		}
	});
});
