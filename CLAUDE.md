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
bun run updates        # pull app updates from GitHub into src/lib/updates/ (needs `gh auth login`)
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
- **server**: every other `src/**/*.{test,spec}.{js,ts}` file, and `scripts/**/*.{test,spec}.{js,ts}`, runs in Node.

`expect.requireAssertions` is on, so a test that makes no assertion fails.

Formatting is Prettier with tabs, single quotes, no trailing commas, a print width of 100, and the Svelte and Tailwind plugins. `biome.json` is also present, but no script runs Biome, and it disagrees with Prettier on semicolons.

## Architecture

**Posts are mdsvex files.** Each project, job or degree is a `.svx` file in `src/lib/posts/`. To add one, add a `.svx` file there; nothing else needs registering. The frontmatter is typed as `PostMeta` in `src/lib/posts.ts`, and `src/lib/posts.spec.ts` fails if a post is missing a required field or points at an image that doesn't exist.

- Required: `title` (the post page's h1), `name` (the short name the lists show, such as `Taskuni` or `Cisco Systems`), `date` (`YYYY-MM-DD`; for a job, the start), `kind` (`project`, `work` or `education`), `type` (a short label such as `Web app`) and `summary` (one sentence, also the page's meta description).
- Optional: `tags` (shown as chips), `url` (live site; a GitHub `/releases` URL is labelled "Download"), `repo`, `end` (`YYYY-MM-DD`, for jobs), `img` (logo, shown in the post header), `thumb`, `order` and `updates` (see App updates below).
- `img` and `thumb` are paths relative to `static/`, such as `images/projects/taskuni-thumb.webp`, and are typed as `AssetPath`, so `asset()` takes them directly.
- A `project` with a `thumb` (an 800x500 screenshot) is featured on the home page with its screenshot; a `project` without one goes in the Archive table; `work` and `education` go under Experience. `groupPosts()` makes that split.
- Featured projects are listed by `order` (lowest first), not by date, so every featured project needs a unique `order`; the spec fails otherwise. Archive and Experience are newest first, and a post page's newer/older links always follow the dates.

- `src/lib/posts.ts` loads every post with `import.meta.glob(..., { eager: true })`. The slug is the filename without its extension. `getPosts()` returns the frontmatter sorted by date, newest first. `getPost(slug)` adds the compiled component as `content` and the neighbouring posts by date as `newer` and `older`.
- `src/routes/posts/[slug]/+page.ts` is a universal load: it returns the post, including the component, and throws a 404 for unknown slugs. `+page.svelte` renders the header (type, date, title, summary, tags, Visit and Source buttons) from the frontmatter, then `data.content`, then newer/older links.
- mdsvex 1 is a Vite plugin in `vite.config.ts` (not a Svelte preprocessor). Its `templates.default` is `src/lib/components/MarkdownLayout.svelte`, so every `.svx` is wrapped in it. The template only wraps the body in a styled `prose` article; the post page renders everything else. Post bodies can mix Markdown and raw HTML. mdsvex 1 has its own parser: lists need a blank line before them, and `--`/`---` become en/em dashes through `smart_punctuation`.

**App updates.** A project page can show the app's release notes in an Updates section, with the newest entry open, and an "Updated <date>" link in its header. They come from wherever the app publishes them: `bun run updates` (`scripts/sync-updates.ts`) reads each post's `updates` field, fetches through the `gh` CLI (so private repos work once you're signed in), and writes `src/lib/updates/<slug>.json` with the 8 newest entries. Those files are committed, so builds never touch the network: to publish new notes, run `bun run updates`, then commit and push.

- `updates: 'releases'` reads the GitHub releases of the post's `repo` (WowUpNight, Label Map, Sudokusu). Notes that list several versions under `### 1.7.3`-style headings are split into one entry per version.
- `updates: 'changelog'` reads a Keep a Changelog `CHANGELOG.md` at the root of `repo` (Svelte Migration Analyst). The Unreleased section is left out.
- `updates: 'whats-new'` reads the `WHATS_NEW` array in `src/lib/whats-new-content.ts` of `repo`, the list an app's own What's new panel and landing page show (Pugger). The script reads that file's syntax tree and never runs it. Its "All updates" link goes to the post's `url`.
- Add `:owner/name` to read a repo the post doesn't link to, such as a private one: `whats-new:alijohnzy/wowsu`.
- A post without `updates` is left alone, so a feed written by hand in `src/lib/updates/` stays. `src/lib/updates.ts` holds the `Update` type, and the parsers live in `scripts/release-notes.ts`, which is tested by `scripts/release-notes.spec.ts`.
- Notes are rendered as text, with bold, italics, code and https links picked out by `inlineMarkdown()` and drawn by `InlineMarkdown.svelte`, never as raw HTML.

**Layout.** The design is a two-column split at `lg`: `src/routes/+layout.svelte` puts `Sidebar.svelte` in a sticky left column and the page in the right one; below `lg` the sidebar stacks above the page. The layout also turns on View Transitions through `onNavigate`.

- A featured project's screenshot flies between the home page and its post, in both directions (`src/lib/shots.ts`). The home screenshot and the post's lead image share the `view-transition-name` `shot-<slug>` and the `view-transition-class` `shot`, which `app.css` animates. On the post page, the `leadImage` attachment names the first `img` in the body, or the flex row of images around it (Sudokusu, My_Stuff). So a featured post's body should open with its main screenshot. `onNavigate` waits up to 400 ms for that image to decode before the new page is captured. A view-transition name must be unique on a page, so don't reuse `shot-*` names elsewhere.

- `Sidebar.svelte` holds the profile photo (a joke: after 4 seconds of hovering it swaps to the surprised `profile2.jpeg`, through a CSS `transition-delay` on the way in only), the name, the role and tagline, the section nav, the resume button and the GitHub, LinkedIn and Codewars links. The name is the page's h1 on `/` only; post pages have their own h1.
- The section nav (Projects, Archive, Experience, listed in `src/lib/sections.svelte.ts`) links to `/#id` and is hidden below `lg`. On the home page, the `trackSections` attachment updates the shared `reading` state on scroll, and the sidebar highlights that section. Section ids on the home page must match that list.
- The home page (`src/routes/+page.svelte`) has no About text by design: the owner wants the apps shown, not a description of themselves.

**Styling.** Tailwind v4 is configured CSS-first in `src/app.css`. The design tokens are in `@theme`: colors `base`, `panel`, `line`, `edge`, `muted`, `text`, `heading`, `accent`, `accent-soft` and `accent-ink`, and the fonts. The fonts are Manrope and JetBrains Mono, self-hosted through `@fontsource-variable/*` packages that `+layout.svelte` imports. `app.css` also defines the custom utilities `label` (small uppercase heading text), `chip` (a tag), `button` and `button-primary`. `tailwind.config.ts` is an empty stub, so add design tokens to `app.css`, not there.

**Static assets.** Images are in `static/images/`; project screenshots and icons are in `static/images/projects/`. The resume PDF is `static/resume/John's Resume.pdf` and `Sidebar.svelte` links to it by that exact filename, so a replacement PDF must keep the same name.

**i18n is scaffolded but unused.** Paraglide is wired up: its Vite plugin compiles `messages/*.json` into `src/lib/paraglide/`, which is gitignored and generated at build or dev time. `src/hooks.ts` handles reroute and `src/hooks.server.ts` runs the middleware. No component uses messages yet, `project.inlang/settings.json` lists only the `tr` locale, and `src/app.html` hardcodes `lang="en"` with no `%paraglide.lang%` placeholder. Until `vite dev`, `vite build` or `svelte-kit sync` has run, imports from `#lib/paraglide/*` will not resolve.

**Configuration.** There is no `svelte.config.js`: SvelteKit 3 takes its options (adapter, preprocess, extensions) as arguments to `sveltekit()` in `vite.config.ts`. `eslint.config.js` reads them back through `@sveltejs/load-config`. `tsconfig.json` extends `$app/tsconfig`.

**Imports.** `$lib` no longer exists. Use `#lib/...`, declared under `imports` in `package.json`, and include the file extension (`#lib/posts.ts`, `#lib/components/Sidebar.svelte`).

**Links.** `resolve()` from `$app/paths` only accepts internal routes and **throws at runtime** for external URLs, which takes the page down with a 500. Give external URLs as plain `href` strings; when the URL comes from a variable, add `rel="external"` so the ESLint rule below skips the link. In the other direction, ESLint's `svelte/no-navigation-without-resolve` rejects a bare internal `href`: wrap routes in `resolve('/...')` (for a post, `resolve('/posts/[slug]', { slug })`) and files from `static/` in `asset('...')` (no leading slash).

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
