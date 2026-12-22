# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio site (SvelteKit 3 + Svelte 5 runes, Vite 8, Tailwind CSS v4, mdsvex 1), deployed to Vercel via `@sveltejs/adapter-vercel`. The lockfile is `bun.lock`, so install with `bun install`; the `package.json` scripts work with either `bun run` or `npm run`.

- **Node 22.17 or later is required** (SvelteKit 3 and Vitest 5). `.node-version` pins 24 for fnm/nvm, and `engines` in `package.json` enforces the minimum.
- **`bunfig.toml` sets `install.minimumReleaseAge` to 7 days.** Bun will not install a version published less than a week ago, so `bun update` and `bun outdated` mark newer releases with `*` and stop short of them. Keep the rule; for one-off CLIs run through `npx`, pass `--before=<date a week ago>` to get the same guarantee.
- TypeScript stays on 6.0.x: SvelteKit 3 accepts `^6 || ^7.1` and typescript-eslint requires `<6.1`.

## Commands

```sh
bun run dev            # dev server
bun run build          # production build (Vercel adapter)
bun run preview        # serve the build on :4173
bun run check          # svelte-kit sync + svelte-check (type checking)
bun run lint           # prettier --check + eslint
bun run format         # prettier --write
bun run test           # unit tests (run once) + e2e
bun run test:unit      # vitest in watch mode
bun run test:e2e       # playwright; builds and previews on :4173 first
```

Single test file or Vitest project:

```sh
npx vitest run src/demo.spec.ts
npx vitest run --project server   # node-environment tests
npx vitest run --project client   # browser tests (Playwright Chromium)
npx playwright test e2e/demo.test.ts
```

Vitest has two projects, defined in `vite.config.ts`:

- **client**: `src/**/*.svelte.{test,spec}.{js,ts}` runs in a real Chromium through `@vitest/browser-playwright` (import `page` from `vitest/browser`) and renders components with `vitest-browser-svelte`.
- **server**: every other `src/**/*.{test,spec}.{js,ts}` file runs in Node.

`expect.requireAssertions` is on, so a test that makes no assertion fails.

Formatting is Prettier with tabs, single quotes, no trailing commas, a print width of 100, and the Svelte and Tailwind plugins. `biome.json` is also present, but no script runs Biome, and it disagrees with Prettier on semicolons.

## Architecture

**Posts are mdsvex files.** Each "Works & Experience" entry is a `.svx` file in `src/lib/posts/`, with frontmatter `title`, `date` (`YYYY-MM-DD`) and an optional `img`. `img` is a filename under `static/images/` and is used as the logo on the home list. To add an entry, add a `.svx` file there; nothing else needs registering.

- `src/lib/posts.ts` loads every post with `import.meta.glob(..., { eager: true })`. The slug is the filename without its extension. `getPosts()` returns the frontmatter sorted by date, newest first. `getPost(slug)` also returns the compiled component as `content`.
- `src/routes/posts/[slug]/+page.ts` is a universal load: it returns the post, including the component, and throws a 404 for unknown slugs. `+page.svelte` renders `data.content` as a component.
- mdsvex 1 is a Vite plugin in `vite.config.ts` (not a Svelte preprocessor). Its `templates.default` is `src/lib/components/MarkdownLayout.svelte`, so every `.svx` is wrapped in it. The template receives the frontmatter as props and renders the title, the formatted date, a `prose prose-invert` article and a back link. Post bodies can mix Markdown and raw HTML. mdsvex 1 has its own parser: lists need a blank line before them, and `--`/`---` become en/em dashes through `smart_punctuation`.

**Shell and navigation.** `src/routes/+layout.svelte` holds the header. On `/` it shows a large profile image that swaps on hover; on other pages it shows a small image linking home. It also turns on View Transitions through `onNavigate`. `Nav.svelte` (icon links to GitHub, Codewars, LinkedIn and the resume) changes layout depending on whether the current page is home: centered and horizontal on `/`, fixed and vertical on the left at `md` and up on post pages. The home page (`src/routes/+page.svelte`) wraps its content in `Layout.svelte`, which holds the intro text and the page title.

**Styling.** Tailwind v4 is configured CSS-first in `src/app.css`. The theme colors (`primary`, `secondary`, `accent`, `text` and others) are set in `@theme`, and global `a` and `img` styles are set in `@layer base`. `tailwind.config.ts` is an empty stub, so add design tokens to `app.css`, not there.

**Static assets.** Images are in `static/images/`. The resume PDF is `static/resume/John's Resume.pdf` and `Nav.svelte` links to it by that exact filename, so a replacement PDF must keep the same name.

**i18n is scaffolded but unused.** Paraglide is wired up: its Vite plugin compiles `messages/*.json` into `src/lib/paraglide/`, which is gitignored and generated at build or dev time. `src/hooks.ts` handles reroute and `src/hooks.server.ts` runs the middleware. No component uses messages yet, `project.inlang/settings.json` lists only the `tr` locale, and `src/app.html` hardcodes `lang="en"` with no `%paraglide.lang%` placeholder. Until `vite dev`, `vite build` or `svelte-kit sync` has run, imports from `#lib/paraglide/*` will not resolve.

**Configuration.** There is no `svelte.config.js`: SvelteKit 3 takes its options (adapter, preprocess, extensions) as arguments to `sveltekit()` in `vite.config.ts`. `eslint.config.js` reads them back through `@sveltejs/load-config`. `tsconfig.json` extends `$app/tsconfig`.

**Imports.** `$lib` no longer exists. Use `#lib/...`, declared under `imports` in `package.json`, and include the file extension (`#lib/posts.ts`, `#lib/components/Nav.svelte`).

**Links.** `resolve()` from `$app/paths` only accepts internal routes and **throws at runtime** for external URLs, which takes the page down with a 500. Give external URLs as plain `href` strings. In the other direction, ESLint's `svelte/no-navigation-without-resolve` rejects a bare internal `href`: wrap routes in `resolve('/...')` and files from `static/` in `asset('...')` (no leading slash).

## Svelte MCP server

You are able to use the Svelte MCP server, where you have access to comprehensive Svelte 5 and SvelteKit documentation. Here's how to use the available tools effectively:

### 1. list-sections

Use this FIRST to discover all available documentation sections. Returns a structured list with titles, use_cases, and paths.
When asked about Svelte or SvelteKit topics, ALWAYS use this tool at the start of the chat to find relevant sections.

### 2. get-documentation

Retrieves full documentation content for specific sections. Accepts single or multiple sections.
After calling the list-sections tool, you MUST analyze the returned documentation sections (especially the use_cases field) and then use the get-documentation tool to fetch ALL documentation sections that are relevant for the user's task.

### 3. svelte-autofixer

Analyzes Svelte code and returns issues and suggestions.
You MUST use this tool whenever writing Svelte code before sending it to the user. Keep calling it until no issues or suggestions are returned.

### 4. playground-link

Generates a Svelte Playground link with the provided code.
After completing the code, ask the user if they want a playground link. Only call this tool after user confirmation and NEVER if code was written to files in their project.
