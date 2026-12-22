import type { Attachment } from 'svelte/attachments';

/*
 * A featured project's screenshot on the home page and the lead image of its post share a
 * view-transition-name, so the image flies between the two pages when either is opened.
 */

/** The view-transition-name shared by a project's screenshot and its post's lead image. */
export function shotName(slug: string): string {
	return `shot-${slug}`;
}

/**
 * Names the lead image of a post body after the project. When the image sits in a row of
 * screenshots (a flex container with several images), the whole row is named instead.
 */
export function leadImage(slug: string): Attachment<HTMLElement> {
	return (body) => {
		const img = body.querySelector('img');
		if (!img) return;

		const row = img.parentElement;
		const target =
			row &&
			row !== body &&
			getComputedStyle(row).display === 'flex' &&
			row.querySelector('img + img')
				? row
				: img;

		target.style.setProperty('view-transition-name', shotName(slug));
		target.style.setProperty('view-transition-class', 'shot');
		target.dataset.shot = slug;
		return () => {
			target.style.removeProperty('view-transition-name');
			target.style.removeProperty('view-transition-class');
			delete target.dataset.shot;
		};
	};
}

/**
 * Resolves once the images named after `slug` have decoded, or after `timeout` ms, so a view
 * transition doesn't capture the new page before its image has loaded.
 */
export async function shotReady(slug: string, timeout = 400): Promise<void> {
	const shot = document.querySelector(`[data-shot="${CSS.escape(slug)}"]`);
	if (!shot) return;

	const images = shot instanceof HTMLImageElement ? [shot] : [...shot.querySelectorAll('img')];
	await Promise.race([
		Promise.allSettled(images.map((image) => image.decode())),
		new Promise((resolve) => setTimeout(resolve, timeout))
	]);
}
