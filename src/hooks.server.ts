import type { Handle } from '@sveltejs/kit/hooks';
import { paraglideMiddleware } from '#lib/paraglide/server.js';

// `event.request` is read-only in SvelteKit 3. The `reroute` hook in src/hooks.ts already
// maps localized URLs to routes, so the middleware is only needed for the locale.
const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ locale }) =>
		resolve(event, {
			transformPageChunk: ({ html }) => html.replace('%paraglide.lang%', locale)
		})
	);

export const handle: Handle = handleParaglide;
