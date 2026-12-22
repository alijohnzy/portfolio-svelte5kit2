<script lang="ts">
	import { inlineMarkdown } from '#lib/updates.ts';

	// Renders the bold, italics, code and links in a line of release notes as elements,
	// never as raw HTML.
	let { text }: { text: string } = $props();
	const parts = $derived(inlineMarkdown(text));
</script>

{#each parts as part, i (i)}
	{#if part.kind === 'strong'}
		<strong class="font-semibold text-heading">{part.text}</strong>
	{:else if part.kind === 'em'}
		<em>{part.text}</em>
	{:else if part.kind === 'code'}
		<code class="rounded bg-line px-1 py-0.5 font-mono text-[0.85em] text-accent-soft">
			{part.text}
		</code>
	{:else if part.kind === 'link'}
		<a
			href={part.href}
			target="_blank"
			rel="external"
			class="font-semibold text-accent hover:underline"
		>
			{part.text}
		</a>
	{:else}
		{part.text}
	{/if}
{/each}
