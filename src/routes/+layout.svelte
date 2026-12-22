<script lang="ts">
	import '@fontsource-variable/manrope';
	import '@fontsource-variable/jetbrains-mono';
	import '../app.css';
	import { onNavigate } from '$app/navigation';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import { shotReady } from '#lib/shots.ts';

	const { children } = $props();

	onNavigate((navigation) => {
		if (navigation.shallow && navigation.type === 'goto') return;
		if (!document.startViewTransition) return;

		// The project being opened, or the one being left: its screenshot flies between the pages.
		const slug = navigation.to?.params?.slug ?? navigation.from?.params?.slug;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
				if (slug) await shotReady(slug);
			});
		});
	});
</script>

<div class="mx-auto max-w-7xl lg:grid lg:grid-cols-[minmax(22rem,26rem)_minmax(0,1fr)]">
	<Sidebar />
	<main class="px-6 pt-12 pb-24 sm:px-10 lg:pt-20 lg:pr-16 lg:pl-12">
		{@render children()}
		<footer class="mt-24 text-sm text-muted">
			Built with SvelteKit and Tailwind CSS, set in Manrope and JetBrains Mono.
		</footer>
	</main>
</div>
