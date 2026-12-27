# Migrate chinpen.net/blog to Astro

Ship the migration on one branch in one pull request. Keep the current design, published URLs and article text. Leave production on Eleventy until the Astro build passes the parity checks. Use each stage below as a commit and record the results in the PR.

## Target architecture

```mermaid
flowchart TD
    A[Markdown and MDX posts] --> B[Typed Astro content collection]
    B --> C[Published posts plus drafts in development]
    C --> D[Archive and post pages]
    C --> E[Atom feed with static demo fallbacks]
    C --> F[Legacy redirect pages]
    C --> G[Sitemap]
    H[About page] --> G
    H --> I[Astro layouts and CSS]
    D --> I
    J[Vanilla JS demos and optional Vue islands] --> D
    K[Public files and published post assets] --> L[Static dist directory]
    I --> L
    E --> L
    F --> L
    G --> L
    L --> M[CI checks]
    M --> N[GitHub Pages at /blog/]
```

During migration, Eleventy and Astro read the same posts and assets from `src/_posts/`. Keep the original Markdown available to Eleventy until cutover. Stage only the MDX conversions separately as described in stage 5.

Proposed layout after cutover

```text
astro.config.mjs
public/                         Stable site files and original image URLs
src/
  assets/                       Site images for Astro to optimise
  components/                   Navigation, metadata, icons and demos
  content.config.ts             Post loader and frontmatter schema
  content/posts/
    <slug>/index.md             Ordinary post with assets alongside it
    auralizr/index.mdx          Interactive post with its JS and audio
  layouts/                      Shared page and article layouts
  lib/                          Site settings, post queries and URL helpers
  pages/
    index.astro                 All posts, newest first
    [slug].astro                Individual posts
    [year]/[month]/[slug].astro Legacy post redirects
    tags/index.astro            Redirect to the archive
    about.astro
    404.astro
    feed.xml.ts
    sitemap.xml.ts
  styles/                       Global defaults and article typography
```

## 1. Capture the Eleventy baseline

- [ ] Record the starting commit, Node version and pnpm version. From a clean checkout run `pnpm install --frozen-lockfile` and `ELEVENTY_RUN_MODE=build pnpm run build:prod`. Save the generated `dist/` outside the working tree.
- [ ] Inventory the emitted routes, heading IDs, metadata, internal links and asset checksums. Map output paths to URLs under `https://chinpen.net/blog/`. Record existing failures separately so they can be distinguished from regressions.
- [ ] Capture desktop and mobile screenshots of the archive, About, 404, Auralizr and posts covering long titles, images, lists, code blocks and embeds. Record viewport sizes and browser. Exercise demos and note any existing failures.
- [ ] Inspect the rendered feed, sitemap, tag page and historical links. Build a mapping from historical dated paths to current URLs using repository history and published links. Include former slugs and compare coverage with the current 404 handler, which strips year and month segments dynamically. Record any paths whose destination is uncertain.
- [ ] Record HTML, CSS and JavaScript transfer sizes for the screenshot pages with a cold cache. Use the same browser and compression settings for both builds. Separate third-party requests from site assets.

**Done when** all 91 source posts are accounted for and the baseline can be inspected independently of subsequent builds.

## 2. Run Astro alongside Eleventy

- [ ] Select a supported Astro release and compatible Node LTS. Pin the same Node version locally and in CI. Keep pnpm 10 and commit the updated lockfile.
- [ ] Configure static output, strict TypeScript, MDX, Vue and built-in Shiki with `snazzy-light`. Set `site` to `https://chinpen.net`, `base` to `/blog/` and use trailing slashes for page routes.
- [ ] Add temporary `dev:astro`, `build:astro` and `preview:astro` scripts. Use a separate Astro output directory during comparison. Keep the original Eleventy source and build runnable until stage 8. Limit Eleventy's input to its original files so it ignores new Astro content and pages.
- [ ] Centralise internal URL generation using the configured base. Keep external links such as the main site home page unchanged. Generate absolute canonical URLs from the same settings.

**Done when** both builds run independently, Astro dev and preview serve `/blog/`, and the existing deployment still builds Eleventy.

## 3. Migrate content and assets

- [ ] Point the Astro collection loader at `src/_posts/*/index.md`. Read colocated assets from the same directories. Keep edits to shared sources compatible with both builds. Preserve title, publication date, optional metadata, raw HTML and code examples. Ignore Eleventy-only fields in Astro until cleanup at cutover.
- [ ] Validate frontmatter with a typed schema. Derive each route from the containing directory unless an optional slug overrides it. Reject duplicate slugs and reserved routes. Preserve calendar dates across time zones and check ordering for posts published on the same day.
- [ ] Use one post query for routes, archive, feed, sitemap and redirects. Show marked drafts locally and exclude them and their private assets from production. Test with a temporary draft.
- [ ] Serve colocated legacy assets at their original relative paths in development and copy them unchanged to the corresponding output directories at build time. Include images, JS, MP3, WAV and PDF files. Avoid copying article sources. Check for path collisions.
- [ ] Use Astro image optimisation for new images and site artwork while keeping original public image URLs available. Preserve the favicon, `humans.txt` and `googlee17a18e59a863057.html`.
- [ ] Verify and fix broken internal links, starting with the relative link to `where-is-acoustics-used` in Auralizr. Record each correction and leave the prose untouched.

**Done when** every published post has its expected route and date, original assets resolve under the production base and the draft test passes.

## 4. Rebuild the presentation

- [ ] Port the Liquid layouts, hero, navigation, footer, archive, About and 404 page to Astro. Preserve the full newest-first archive and existing navigation destinations.
- [ ] Replace Tailwind and Typography with scoped component CSS and shared article styles. Match widths, breakpoints, fonts, spacing, colours, code blocks and media sizing. Render the existing Tabler icons as inline SVGs.
- [ ] Compare heading IDs and preserve old fragment links where Markdown rendering changes. Compare rendered Markdown-it and Astro output for raw HTML, escaped punctuation, indented and fenced code, tables, heading IDs and syntax highlighting. Review differences in rendered text and structure across all posts.
- [ ] Build previous and next links from the same ordered list as the archive. Check direction, same-day ordering, both endpoints and a draft between two published posts.
- [ ] Render math at build time with `remark-math` and `rehype-katex`. Include the required KaTeX styles and fonts. Check all five equations in `constrained-optimization` against the source, including fractions and subscripts. Verify they render without JavaScript and fit or scroll on narrow screens. Retire the legacy MathJax script and `hasjax` flag at cutover.

**Done when** the representative pages match on desktop and mobile, allowing reviewed differences in line wrapping and spacing. Static pages load no Vue runtime.

## 5. Migrate interactive posts

- [ ] Inspect rendered posts for executable scripts and event handlers. Stage only posts that run their own JS as `src/content/posts/<slug>/index.mdx`. Configure the Astro loader to select the MDX version instead of its Markdown counterpart, with one entry per slug. Continue serving assets from the shared tree. Compare each conversion with the latest Markdown before cutover. Keep ordinary Markdown, code samples and standalone iframe embeds in place where they work.
- [ ] Start with `auralizr/index.mdx`. Keep `convolve-demo.js`, its relative audio paths and control IDs. Isolate markup in an Astro component if needed to preserve script timing and avoid MDX parsing issues.
- [ ] Test original playback, hall, stairwell and stop controls after a user gesture. Check the browser console and network requests. Exercise any other demos found in the inventory.
- [ ] Use Vue islands for new interactive components, hydrating only where needed. Provide a static link to the live demo for feed readers.

**Done when** demos work in dev and production preview, and executable examples remain distinct from displayed code.

## 6. Restore feeds, metadata and old links

- [ ] Generate valid Atom at `/blog/feed.xml` with the latest 20 published posts, stable IDs, dates, absolute links and full HTML. Preserve existing entry IDs where available. Replace executable controls with demo links and retain static examples.
- [ ] Generate `/blog/sitemap.xml` from canonical public pages and posts. Exclude drafts, redirects and error pages. Add canonical URLs, Open Graph, Twitter cards and feed discovery in a shared head component. Replace the missing `site-logo.png` fallback with an existing image such as `img/chinpen.jpg`. Check that default and page-specific social image URLs are absolute and resolve to images in the production build.
- [ ] Generate redirects for each current post’s dated path and every historical alias identified in stage 1. Test every mapping, including renamed slugs, and flag unresolved destinations before retiring the dynamic handler. Generate static redirect pages for these links and `/blog/tags/`. Target the corresponding article or blog archive. Use a direct fallback link and preserve query strings and fragments when forwarding in the browser. GitHub Pages serves these as HTML, so test the final destination rather than expecting an HTTP 301.
- [ ] Keep `404.html` with a link to the archive. Remove the obsolete Google helper, tag listing and Disqus integration.

**Done when** both XML files parse, feed content is readable without JS, redirects reach their targets in one hop and unknown paths show the 404 page.

## 7. Verify parity before cutover

- [ ] Compare the two clean production builds. Check every baseline page, anchor and public asset against Astro. Compare original asset checksums. Explain intentional changes such as retired generated CSS and the tag redirect in the PR.
- [ ] Repeat the screenshot set at the same viewport sizes and review side by side. Retest demos, direct article loads, nested asset paths and bookmarked fragments with the output mounted at `/blog/`.
- [ ] Navigate the archive, posts and demo controls by keyboard. Verify visible focus, accessible names for icon-only links, meaningful alt text, text contrast and reduced-motion behaviour for animations.
- [ ] Compare HTML, CSS and JavaScript sizes against stage 1. Investigate increases, confirm ordinary posts load no hydration runtime and check that only intended interactive components hydrate.
- [ ] Add permanent PR checks for a frozen install, Astro type checking, production build, internal links, fragments, assets and XML validity. Assert expected feed entries and sitemap coverage. Catch missing or duplicated `/blog/` prefixes. Keep deployment permissions out of PR checks.
- [ ] Keep the Eleventy comparison and screenshot review as one-time migration evidence. Record outstanding failures and resolve regressions before removing Eleventy.

**Done when** the checks pass, all differences are accounted for and the PR includes the reviewed screenshots and demo results.

## 8. Cut over and document

- [ ] Reconcile any new or edited posts from master and rerun parity checks. Move the shared post directories, including assets, from `src/_posts/` to `src/content/posts/`. For staged conversions, retain the reviewed MDX entry and move its sibling assets alongside it. Remove the superseded Markdown only after confirming no edits were lost.
- [ ] Point the loader and asset handling at the final tree, remove temporary MDX selection logic and verify one entry per published slug. Keep file moves separate from frontmatter cleanup to make history easy to follow. Remove obsolete layout, comments, generic post tags and `hasjax` fields.
- [ ] Remove Eleventy, Liquid, Tailwind, obsolete build dependencies and old templates. Check references before deleting legacy configuration. Regenerate the pnpm lockfile.
- [ ] Make `pnpm dev`, `pnpm build` and `pnpm preview` use Astro. Restore `dist/` as the final output directory. Remove temporary scripts and Eleventy environment variables.
- [ ] Update `.github/workflows/deploy.yml` to run the verified Astro build and upload `dist/` directly. Preserve deployment from master and manual dispatch. Require successful checks before publishing.
- [ ] Update the README with prerequisites, commands, frontmatter examples, drafts, slugs, asset paths, Markdown versus MDX, Vue hydration, feed fallbacks, deployment and rollback.
- [ ] Repeat the checks from a clean checkout of the final PR commit. Confirm the final output matches the approved Astro build. Record the last successful Eleventy deployment commit before merging.
- [ ] After deployment, check the live archive, About, a dated redirect, a missing URL, Auralizr playback, an original download, the feed and sitemap. Check that a direct request to a nested page loads its CSS and assets.

**Done when** the live site passes smoke tests and a fresh checkout can build and preview it using the README alone.

## Rollback

If publishing breaks routes, assets, article rendering or demos, restore the last verified Eleventy deployment. Re-run its successful GitHub Actions workflow if available. Otherwise revert the migration PR on master through a rollback PR, including the old workflow, source, package manifest and lockfile. Confirm the Pages deployment succeeded and repeat the live checks against the Eleventy baseline. Keep any posts published since cutover when preparing the revert. Reproduce the regression on the migration branch and add a focused check before retrying.
