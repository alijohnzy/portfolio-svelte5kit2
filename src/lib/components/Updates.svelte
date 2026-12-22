<script lang="ts">
	import InlineMarkdown from '#lib/components/InlineMarkdown.svelte';
	import { updateDate, type UpdateFeed } from '#lib/updates.ts';

	let { feed }: { feed: UpdateFeed } = $props();
</script>

<section id="updates" aria-labelledby="updates-heading" class="mt-16 scroll-mt-8">
	<h2
		id="updates-heading"
		class="mb-6 flex items-center gap-3 label text-heading after:h-px after:flex-1 after:bg-line"
	>
		Updates
	</h2>

	<ol class="space-y-3">
		{#each feed.updates as update, i (`${update.version}-${update.date}-${i}`)}
			<li>
				<details
					open={i === 0}
					class="group rounded-2xl border border-edge transition-colors open:bg-panel/60"
				>
					<summary
						class="flex cursor-pointer list-none items-baseline gap-x-3 gap-y-1 p-4 sm:p-5 [&::-webkit-details-marker]:hidden"
					>
						<span
							aria-hidden="true"
							class="text-muted transition-transform duration-200 group-open:rotate-90"
						>
							›
						</span>
						<span class="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
							<span class="font-semibold text-heading">{update.title ?? update.version}</span>
							{#if update.title && update.version}
								<span class="chip">{update.version}</span>
							{/if}
						</span>
						{#if update.date}
							<time datetime={update.date} class="shrink-0 font-mono text-xs text-muted">
								{updateDate(update.date)}
							</time>
						{/if}
					</summary>

					<div class="space-y-4 px-4 pb-5 text-[15px] leading-relaxed sm:px-5 sm:pl-10">
						{#if update.summary}
							<p><InlineMarkdown text={update.summary} /></p>
						{/if}
						{#each update.sections as section, s (s)}
							<div>
								{#if section.title}
									<h3 class="mb-2 label text-muted">{section.title}</h3>
								{/if}
								<ul class="list-disc space-y-1.5 pl-5 marker:text-accent">
									{#each section.items as item, n (n)}
										<li><InlineMarkdown text={item} /></li>
									{/each}
								</ul>
							</div>
						{/each}
						{#if update.url}
							<a
								href={update.url}
								target="_blank"
								rel="external"
								class="inline-block text-sm font-semibold text-heading hover:text-accent"
							>
								Release notes <span aria-hidden="true">↗</span>
							</a>
						{/if}
					</div>
				</details>
			</li>
		{/each}
	</ol>

	<a
		href={feed.source}
		target="_blank"
		rel="external"
		class="mt-5 inline-block text-sm font-semibold text-heading hover:text-accent"
	>
		All updates <span aria-hidden="true">↗</span>
	</a>
</section>
