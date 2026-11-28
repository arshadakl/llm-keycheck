# Keycheck

Test whether an AI provider API key works: pick a provider, load its models, send one real message.

Astro 7 (static) · Vue 3 · shadcn-vue · Tailwind CSS 4 · Cloudflare Pages Functions

## Run

Requires Node 22.12 or newer.

Astro is held at `~7.3` (with `@astrojs/vue` `~7.0`) because 7.4 requires Node 22.23.4. `npm audit` reports advisories for 7.3
that concern dynamic tag names and the Node adapter, neither of which this project uses. Move to the latest release
after upgrading Node.

```bash
npm install
npm run preview      # build, then run site + API at http://localhost:8788

# with hot reload, in two terminals (build once first):
npm run dev:api      # Pages Functions on :8788
npm run dev          # http://localhost:4321, proxies /api to :8788

npm test             # unit tests
npm run check        # type check
```

`dev:api` serves the last build's Functions and reloads them when server code changes.

## Deploy to Cloudflare Pages

The site is static. The two API routes in `functions/` run as Pages Functions, so no Astro adapter is used
(the official Cloudflare adapter targets Workers only).

**From Git:** in the Cloudflare dashboard, create a **Pages** project from the repository.

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Build command | `npm run build` |
| Output directory | `dist` |

`.node-version` pins Node for the build. `wrangler.toml` sets the project name and compatibility date.

**From your machine:** `npx wrangler login`, then `npm run deploy`.

## Layout

```
functions/api/       POST /api/models, POST /api/test (Pages Functions)
src/
  lib/providers/     catalog (client-safe metadata) and shared types
  lib/server/        vendor adapters, registry, HTTP, verdict rules
  composables/       useKeyTester (all client state)
  components/tester/ app UI
  components/ui/     shadcn-vue (generated)
```

## Add a provider

1. Add an entry to `src/lib/providers/catalog.ts`.
2. Add its adapter to `src/lib/server/registry.ts`. An OpenAI-compatible vendor needs one line:
   `name: openAiCompatible('https://api.example.com/v1')`.

The type checker fails if step 2 is missed. A vendor with its own request shape gets a file in `lib/server/adapters/`.

## Content and SEO

- Site name, domain and creator link live in `src/lib/site.ts`. `public/robots.txt` repeats the domain, so change both.
- Blog posts are Markdown files in `src/content/blog/`; the file name becomes the URL. The build fails if a title is not
  30–60 characters or a description is not 120–160, the lengths search results can show.
- Update `updatedDate` when a post changes materially. Provider APIs move, so re-check the posts now and then.
- `BaseLayout.astro` emits canonical, Open Graph and JSON-LD tags. The sitemap is generated at build.

## Verdicts

| Verdict | Meaning |
| --- | --- |
| Key is valid | The model answered. |
| Key rejected | HTTP 401, or a 400 that names the key. |
| Request refused | HTTP 402, 403 or 429: billing, permission or rate limit. |
| Could not verify | Wrong model, provider error or timeout. Says nothing about the key. |

## Security

- Requests go through this app's server, because not every vendor allows browser (CORS) calls.
- Keys are never stored or logged. Vendor URLs are fixed in code.
- There is no rate limiting or authentication in the app. For a public deployment, add a Cloudflare rate limiting rule for `/api/*`.
- Providers see Cloudflare's IP address, not the visitor's. A region or IP block can differ from what the key does elsewhere.
- Response headers for static files are set in `public/_headers`.
