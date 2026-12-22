import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { getPosts, groupPosts } from '#lib/posts.ts';
import Page from './+page.svelte';

describe('/+page.svelte', () => {
	it('links to every post by its name', async () => {
		render(Page);
		await expect.element(page.getByRole('heading', { name: 'Projects' })).toBeInTheDocument();

		const posts = getPosts();
		expect(posts.length).toBeGreaterThan(0);
		const links = [...document.querySelectorAll('a')];
		for (const post of posts) {
			const link = links.find((a) => a.getAttribute('href')?.endsWith(`posts/${post.slug}`));
			expect(link?.textContent, post.slug).toContain(post.name);
		}
	});

	it('shows a screenshot for every featured project', async () => {
		render(Page);

		const projects = page.getByRole('region', { name: 'Projects' });
		await expect.element(projects).toBeInTheDocument();
		expect(projects.element().querySelectorAll('img')).toHaveLength(groupPosts().featured.length);
	});
});
