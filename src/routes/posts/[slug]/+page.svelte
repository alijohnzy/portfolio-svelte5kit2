<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import Tags from '#lib/components/Tags.svelte';
	import Updates from '#lib/components/Updates.svelte';
	import { period, urlLabel } from '#lib/posts.ts';
	import { leadImage } from '#lib/shots.ts';
	import { updateDate } from '#lib/updates.ts';
	import { formatDate } from '#lib/utils.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const Content = $derived(data.content);
	const back = $derived(data.kind === 'project' ? 'projects' : 'experience');
	const latest = $derived(data.updates?.updates[0]);
</script>

<svelte:head>
	<title>{data.name} · John Can Aygin</title>
	<meta name="description" content={data.summary} />
</svelte:head>

<a
	href={resolve(`/#${back}`)}
	class="inline-flex items-center gap-2 label text-muted transition-colors hover:text-accent"
>
	<span aria-hidden="true">←</span> All {back}
</a>

<header class="mt-8 border-b border-line pb-8">
	<div class="flex items-center gap-4">
		{#if data.img}
			<img
				src={asset(data.img)}
				alt=""
				width="48"
				height="48"
				class="size-12 shrink-0 rounded-xl bg-heading object-contain p-1.5"
			/>
		{/if}
		<p class="label text-accent">
			{data.type}
			<span class="text-muted">·</span>
			<time datetime={data.date} class="text-muted">
				{data.kind === 'project' ? formatDate(data.date) : period(data)}
			</time>
			{#if latest?.date}
				<span class="text-muted">·</span>
				<a href="#updates" class="text-muted transition-colors hover:text-accent">
					Updated <time datetime={latest.date}>{updateDate(latest.date)}</time>
				</a>
			{/if}
		</p>
	</div>
	<h1 class="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-heading sm:text-4xl">
		{data.title}
	</h1>
	<p class="mt-4 max-w-2xl text-lg leading-relaxed">{data.summary}</p>
	<Tags tags={data.tags} class="mt-5" />
	{#if data.url || data.repo}
		<p class="mt-6 flex flex-wrap gap-3">
			{#if data.url}
				<a href={data.url} target="_blank" rel="external" class="button button-primary">
					{urlLabel(data.url)} <span aria-hidden="true">↗</span>
				</a>
			{/if}
			{#if data.repo}
				<a href={data.repo} target="_blank" rel="external" class="button">
					Source <span aria-hidden="true">↗</span>
				</a>
			{/if}
		</p>
	{/if}
</header>

<!-- A featured project's lead image flies in from, and back to, its home-page screenshot. -->
<div class="mt-8" {@attach data.thumb && leadImage(data.slug)}>
	<Content />
</div>

{#if data.updates}
	<Updates feed={data.updates} />
{/if}

<nav aria-label="More posts" class="mt-16 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
	{#each [{ post: data.newer, label: 'Newer' }, { post: data.older, label: 'Older' }] as { post, label } (label)}
		{#if post}
			<a
				href={resolve('/posts/[slug]', { slug: post.slug })}
				class={[
					'group rounded-2xl border border-edge p-5 transition-colors hover:border-accent hover:bg-panel',
					label === 'Older' && 'sm:col-start-2 sm:text-right'
				]}
			>
				<span class="label text-muted">
					{#if label === 'Newer'}<span aria-hidden="true">←</span>{/if}
					{label}
					{#if label === 'Older'}<span aria-hidden="true">→</span>{/if}
				</span>
				<span class="mt-2 block font-semibold text-heading group-hover:text-accent">
					{post.name}
				</span>
				<span class="mt-1 block text-sm">{post.type}</span>
			</a>
		{/if}
	{/each}
</nav>
