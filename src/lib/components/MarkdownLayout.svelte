<script lang="ts">
	import type { Snippet } from 'svelte';

	// mdsvex also passes the post's frontmatter as props; the post page renders it.
	let { children }: { children: Snippet } = $props();
</script>

<article
	class="prose max-w-none prose-invert prose-headings:font-bold prose-headings:text-heading prose-a:font-semibold prose-a:text-accent prose-a:no-underline hover:prose-a:underline prose-strong:text-heading prose-li:marker:text-accent prose-img:rounded-xl prose-img:border prose-img:border-edge"
>
	{@render children()}
</article>
