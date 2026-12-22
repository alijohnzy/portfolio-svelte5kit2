import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';

/** The home page's sections, in page order, as the sidebar lists them. */
export const sections = [
	{ id: 'projects', label: 'Projects' },
	{ id: 'archive', label: 'Archive' },
	{ id: 'experience', label: 'Experience' }
] as const;

export type SectionId = (typeof sections)[number]['id'];

/** The section being read; only ever written in the browser, so the server always renders the first. */
export const reading = $state<{ id: SectionId }>({ id: sections[0].id });

/**
 * Keeps `reading.id` on the last section whose top has scrolled past a third of the viewport,
 * or on the last section once the page is scrolled to the bottom.
 */
export const trackSections: Attachment<HTMLElement> = (container) => {
	const update = () => {
		const atBottom =
			window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
		let current: SectionId = sections[0].id;
		for (const { id } of sections) {
			const section = container.querySelector(`#${id}`);
			if (!section) continue;
			if (atBottom || section.getBoundingClientRect().top <= window.innerHeight / 3) current = id;
		}
		reading.id = current;
	};

	update();
	const offScroll = on(window, 'scroll', update, { passive: true });
	const offResize = on(window, 'resize', update);
	return () => {
		offScroll();
		offResize();
	};
};
