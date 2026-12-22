<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { page } from '$app/state';
	import { reading, sections } from '#lib/sections.svelte.ts';

	const home = $derived(page.route.id === '/');

	const links = [
		{
			label: 'GitHub',
			href: 'https://github.com/alijohnzy',
			icon: asset('images/svgs/github.svg')
		},
		{
			label: 'LinkedIn',
			href: 'https://www.linkedin.com/in/can-aygin',
			icon: asset('images/svgs/linkedin.svg')
		},
		{
			label: 'Codewars',
			href: 'https://www.codewars.com/users/gageracer/stats',
			icon: asset('images/svgs/codewars.svg')
		}
	];
</script>

<aside
	class="flex flex-col gap-6 px-6 pt-12 pb-4 sm:px-10 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-line lg:py-20 lg:pr-10 lg:pl-16"
>
	<a href={resolve('/')} class="group relative block size-20 shrink-0" aria-label="Home">
		<img
			src={asset('images/profile.jpeg')}
			alt=""
			width="80"
			height="80"
			class="size-20 rounded-3xl border-2 border-accent/35 object-cover"
		/>
		<img
			src={asset('images/profile2.jpeg')}
			alt=""
			width="80"
			height="80"
			class="absolute inset-0 size-20 rounded-3xl border-2 border-accent object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
		/>
	</a>

	<div class="space-y-2">
		<svelte:element
			this={home ? 'h1' : 'p'}
			class="text-4xl leading-none font-extrabold tracking-tight text-heading lg:text-[2.6rem]"
		>
			John Can Aygin
		</svelte:element>
		<p class="text-[17px] font-semibold text-accent">Front-end & full-stack engineer</p>
		<p class="max-w-xs leading-relaxed text-pretty">
			I build fast, private, installable apps for the web.
		</p>
	</div>

	<nav aria-label="Sections" class="mt-6 hidden lg:block">
		<ul class="grid gap-4">
			{#each sections as { id, label } (id)}
				{@const current = home && reading.id === id}
				<li>
					<a
						href={resolve(`/#${id}`)}
						aria-current={current ? 'location' : undefined}
						class={[
							'group flex items-center gap-4 py-0.5 label transition-colors',
							current ? 'text-heading' : 'text-muted hover:text-heading'
						]}
					>
						<span
							class={[
								'h-px transition-all duration-300',
								current ? 'w-16 bg-accent' : 'w-8 bg-muted group-hover:w-16 group-hover:bg-heading'
							]}
						></span>
						{label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	<div class="flex flex-wrap items-center gap-3 lg:mt-auto">
		<a href={asset("resume/John's Resume.pdf")} target="_blank" class="button button-primary">
			Resume <span aria-hidden="true">↗</span>
		</a>
		{#each links as { label, href, icon } (label)}
			<a
				{href}
				target="_blank"
				rel="noreferrer"
				title={label}
				class="grid size-11 place-items-center rounded-xl border border-edge transition-colors hover:border-accent"
			>
				<img src={icon} alt={label} width="20" height="20" class="size-5" />
			</a>
		{/each}
	</div>
</aside>
