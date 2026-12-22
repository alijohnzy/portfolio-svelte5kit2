import { error } from '@sveltejs/kit';
import { getPost } from '#lib/posts.ts';
import { getUpdates } from '#lib/updates.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const post = getPost(params.slug);
	if (!post) error(404, `Post not found: ${params.slug}`);

	return { ...post, updates: getUpdates(params.slug) };
};
