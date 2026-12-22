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
	class="flex flex-col gap-5 px-6 pt-8 pb-2 sm:px-10 sm:pt-12 lg:sticky lg:top-0 lg:h-dvh lg:gap-6 lg:overflow-y-auto lg:border-r lg:border-line lg:py-20 lg:pr-10 lg:pl-16"
>
	<!-- Below lg the photo sits beside the name; from lg up everything stacks. -->
	<div class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-4 lg:grid-cols-1 lg:gap-y-2">
		<!-- Hover the photo for 4 seconds and it changes: the delay only applies on the way in. -->
		<a
			href={resolve('/')}
			class="group relative block size-16 shrink-0 sm:size-20 lg:mb-4"
			aria-label="Home"
		>
			<img
				src={asset('images/profile.jpeg')}
				alt=""
				width="80"
				height="80"
				class="size-full rounded-2xl border-2 border-accent/35 object-cover sm:rounded-3xl"
			/>
			<img
				src={asset('images/profile2.jpeg')}
				alt=""
				width="80"
				height="80"
				class="absolute inset-0 size-full rounded-2xl border-2 border-accent object-cover opacity-0 transition-opacity duration-100 group-hover:opacity-100 group-hover:delay-4000 sm:rounded-3xl"
			/>
		</a>

		<div class="space-y-1.5 lg:space-y-2">
			<svelte:element
				this={home ? 'h1' : 'p'}
				class="text-3xl leading-none font-extrabold tracking-tight text-heading sm:text-4xl lg:text-[2.6rem]"
			>
				John Can Aygin
			</svelte:element>
			<p class="font-semibold text-accent sm:text-[17px]">Front-end & full-stack engineer</p>
		</div>

		<p class="col-span-2 leading-relaxed text-pretty lg:col-span-1 lg:max-w-xs">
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
