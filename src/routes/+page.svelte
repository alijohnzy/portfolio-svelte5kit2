<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import Tags from '#lib/components/Tags.svelte';
	import { groupPosts, period, urlLabel, year } from '#lib/posts.ts';
	import { trackSections } from '#lib/sections.svelte.ts';
	import { shotName } from '#lib/shots.ts';

	const { featured, archive, experience } = groupPosts();
</script>

<svelte:head>
	<title>John Can Aygin · Front-end & full-stack engineer</title>
	<meta
		name="description"
		content="Apps and projects by John Can Aygin, a front-end and full-stack engineer who builds fast, private, installable apps for the web."
	/>
</svelte:head>

{#snippet heading(id: string, text: string)}
	<h2
		id="{id}-heading"
		class="mb-6 flex items-center gap-3 label text-heading after:h-px after:flex-1 after:bg-line"
	>
		{text}
	</h2>
{/snippet}

<div class="space-y-20" {@attach trackSections}>
	<section id="projects" aria-labelledby="projects-heading">
		{@render heading('projects', 'Projects')}
		<ul class="space-y-3">
			{#each featured as post (post.slug)}
				<li
					class="group relative -mx-4 grid gap-5 rounded-2xl border border-transparent p-4 transition-colors hover:border-edge hover:bg-panel sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
				>
					<img
						src={asset(post.thumb!)}
						alt=""
						width="800"
						height="500"
						data-shot={post.slug}
						style:view-transition-name={shotName(post.slug)}
						style:view-transition-class="shot"
						class="aspect-8/5 w-full rounded-xl border border-edge bg-panel object-cover transition-transform duration-300 group-hover:scale-[1.015]"
					/>
					<div class="flex min-w-0 flex-col">
						<div class="flex items-baseline justify-between gap-4">
							<h3 class="text-lg font-bold text-heading">
								<a
									href={resolve('/posts/[slug]', { slug: post.slug })}
									class="transition-colors group-hover:text-accent after:absolute after:inset-0 after:rounded-2xl"
								>
									{post.name}
								</a>
							</h3>
							<span class="font-mono text-xs text-muted">{year(post.date)}</span>
						</div>
						<p class="mt-1 label text-muted">{post.type}</p>
						<p class="mt-3 text-[15px] leading-relaxed">{post.summary}</p>
						<Tags tags={post.tags} class="mt-4" />
						{#if post.url || post.repo}
							<p class="relative z-10 mt-auto flex gap-5 pt-4 text-sm font-semibold">
								{#if post.url}
									<a
										href={post.url}
										target="_blank"
										rel="external"
										class="text-heading hover:text-accent"
									>
										{urlLabel(post.url)} <span class="sr-only">{post.name}</span>
										<span aria-hidden="true">↗</span>
									</a>
								{/if}
								{#if post.repo}
									<a
										href={post.repo}
										target="_blank"
										rel="external"
										class="text-text hover:text-accent"
									>
										Source <span class="sr-only">of {post.name}</span>
										<span aria-hidden="true">↗</span>
									</a>
								{/if}
							</p>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	</section>

	<section id="archive" aria-labelledby="archive-heading">
		{@render heading('archive', 'Archive')}
		<table class="w-full text-left text-sm">
			<thead class="sr-only">
				<tr>
					<th scope="col">Year</th>
					<th scope="col">Project</th>
					<th scope="col">Type</th>
					<th scope="col">Built with</th>
					<th scope="col">Link</th>
				</tr>
			</thead>
			<tbody>
				{#each archive as post (post.slug)}
					{@const link = post.url ?? post.repo}
					<tr class="border-b border-line">
						<td class="w-16 py-4 pr-4 align-top font-mono text-xs leading-5 text-muted">
							{year(post.date)}
						</td>
						<td class="py-4 pr-4 align-top">
							<a
								href={resolve('/posts/[slug]', { slug: post.slug })}
								class="font-semibold text-heading hover:text-accent"
							>
								{post.name}
							</a>
							<span class="block text-muted sm:hidden">{post.type}</span>
						</td>
						<td class="hidden py-4 pr-4 align-top text-text sm:table-cell">{post.type}</td>
						<td class="hidden py-4 pr-4 align-top xl:table-cell"><Tags tags={post.tags} /></td>
						<td class="py-4 text-right align-top">
							{#if link}
								<a href={link} target="_blank" rel="external" class="text-muted hover:text-accent">
									<span aria-hidden="true">↗</span>
									<span class="sr-only">
										{post.url ? urlLabel(post.url) : 'Source of'}
										{post.name}
									</span>
								</a>
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</section>

	<section id="experience" aria-labelledby="experience-heading">
		{@render heading('experience', 'Experience & education')}
		<ol>
			{#each experience as post (post.slug)}
				<li class="grid gap-x-6 gap-y-1 border-b border-line py-5 sm:grid-cols-[6.5rem_1fr]">
					<span class="font-mono text-xs leading-6 text-muted">{period(post)}</span>
					<div>
						<h3 class="font-semibold text-heading">
							<a href={resolve('/posts/[slug]', { slug: post.slug })} class="hover:text-accent">
								{post.type} · <span class="text-accent">{post.name}</span>
							</a>
						</h3>
						<p class="mt-1.5 text-[15px] leading-relaxed">{post.summary}</p>
						<Tags tags={post.tags} class="mt-3" />
					</div>
				</li>
			{/each}
		</ol>
	</section>
</div>
