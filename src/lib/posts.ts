import type { Component } from 'svelte';
import type { AssetPath } from '$app/types';

/** Frontmatter of a post in `src/lib/posts/`. */
export type PostMeta = {
	title: string;
	/** `YYYY-MM-DD`; for work and education, the start date. */
	date: string;
	/** `project` entries are listed as apps; `work` and `education` under Experience. */
	kind: 'project' | 'work' | 'education';
	/** Short label, such as "Web app" or "Software Engineer". */
	type: string;
	summary: string;
	tags?: string[];
	/** Short name: the app's name, or the company or school. */
	name: string;
	/** `YYYY-MM-DD`; when a job or study ended. */
	end?: string;
	/** Live site or download page. */
	url?: string;
	/** Source repository. */
	repo?: string;
	/** Logo, relative to `static/`. */
	img?: AssetPath;
	/** 800x500 screenshot, relative to `static/`. Projects with one are featured. */
	thumb?: AssetPath;
	/** Place among the featured projects, lowest first. Every featured project needs one. */
	order?: number;
};

export type Post = PostMeta & { slug: string };

type PostModule = { metadata: PostMeta; default: Component };

const modules = import.meta.glob<PostModule>('/src/lib/posts/*.svx', { eager: true });

const posts: Post[] = Object.entries(modules)
	.map(([path, module]) => ({
		...module.metadata,
		slug: path.slice(path.lastIndexOf('/') + 1, -'.svx'.length)
	}))
	.sort((a, b) => (a.date < b.date ? 1 : -1));

/** Every post, newest first. */
export function getPosts(): Post[] {
	return posts;
}

/** Posts grouped the way the home page lists them: featured projects by `order`, the rest newest first. */
export function groupPosts() {
	const projects = posts.filter((post) => post.kind === 'project');
	return {
		featured: projects
			.filter((post) => post.thumb)
			.toSorted((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity)),
		archive: projects.filter((post) => !post.thumb),
		experience: posts.filter((post) => post.kind !== 'project')
	};
}

/** A post with its compiled body and its neighbours by date, or `undefined` for an unknown slug. */
export function getPost(slug: string) {
	const index = posts.findIndex((post) => post.slug === slug);
	if (index === -1) return undefined;

	return {
		...posts[index],
		content: modules[`/src/lib/posts/${slug}.svx`].default,
		newer: posts[index - 1],
		older: posts[index + 1]
	};
}

/** The calendar year of a `YYYY-MM-DD` date. */
export function year(date: string): string {
	return date.slice(0, 4);
}

/** "2021–2024" for a finished job, "2026" for a single date. */
export function period(post: Pick<PostMeta, 'date' | 'end'>): string {
	const start = year(post.date);
	const end = post.end ? year(post.end) : start;
	return start === end ? start : `${start}–${end}`;
}

/** What following a post's `url` does: GitHub release pages download the app. */
export function urlLabel(url: string): 'Download' | 'Visit' {
	return url.includes('/releases') ? 'Download' : 'Visit';
}
