<script lang="ts">
	let { tags = [], class: className = '' }: { tags?: string[]; class?: string } = $props();
</script>

{#if tags.length}
	<ul class={['flex flex-wrap gap-1.5', className]} aria-label="Built with">
		{#each tags as tag (tag)}
			<li class="chip">{tag}</li>
		{/each}
	</ul>
{/if}
