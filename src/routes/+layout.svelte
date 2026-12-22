<script lang="ts">
	import '@fontsource-variable/manrope';
	import '@fontsource-variable/jetbrains-mono';
	import '../app.css';
	import { onNavigate } from '$app/navigation';
	import Sidebar from '#lib/components/Sidebar.svelte';

	const { children } = $props();

	onNavigate((navigation) => {
		if (navigation.shallow && navigation.type === 'goto') return;
		if (!document.startViewTransition) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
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
