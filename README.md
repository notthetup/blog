# chinpen.net/blog

Personal blog about technology, audio and other geekery. Astro generates a static site for [chinpen.net/blog/](https://chinpen.net/blog/).

## Development

Use Node.js 24 and pnpm 10. Run `pnpm install --frozen-lockfile` followed by `pnpm dev`. Open [localhost:4321/blog/](http://localhost:4321/blog/). Both development and production use the same base path.

Run the same checks as CI before publishing.

```sh
pnpm run check
pnpm run build
pnpm test
```

The tests inspect the generated files in `dist/`. Rebuild after edits. Run `pnpm preview` to try the production build locally.

## Writing a post

Create a file such as `src/content/posts/room-acoustics/index.md`.

```md
---
title: Room acoustics
date: 2026-12-27
draft: true
---

Here is the [recording](./room.wav).
```

Remove `draft: true` to publish. The folder name sets the URL, here `/blog/room-acoustics/`. Use an optional `slug` field to override it. Keep the published URL stable when moving files. Store recordings, scripts, images and downloads alongside the post and use relative links. For links to other articles include the base path, for example `[Auralizr](/blog/auralizr/)`.

Use Markdown for ordinary posts. Fenced code blocks use Shiki. Surround display equations with `$$` for KaTeX rendering.

## Interactive posts

Use `index.mdx` instead of `index.md` when embedding components. An existing JavaScript demo can stay in vanilla JS, as in Auralizr. For a Vue component placed alongside the post, import it after the frontmatter and hydrate it when visible.

```mdx
import Player from './Player.vue'

<div data-demo>
  <Player client:visible />
</div>
```

Wrap the entire interactive region in `data-demo` so Atom readers get a link to the live post. Keep the explanation and static examples outside that wrapper. The feed contains the latest 20 posts.

## Publishing and rollback

Pull requests run the checks without publishing. Pushes to `master` and manual runs of the Pages workflow deploy the checked `dist/` artifact. After publishing, verify the archive, a post, its media and the feed.

To roll back, rerun the workflow for the last known good release. If that run is unavailable, revert the offending change through a pull request, preserving any newer articles. Check the restored deployment before retrying the change.
