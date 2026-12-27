import { readdir, readFile } from 'node:fs/promises'
import { dirname, join, extname } from 'node:path'
import type { APIRoute } from 'astro'
import mime from 'mime'
import { posts, slug } from '../lib/posts'

// Keep original downloads and relative demo URLs alongside optimised images.
export async function getStaticPaths() {
  const paths = []
  for (const post of await posts()) {
    const dir = dirname(post.filePath!)
    for (const file of await readdir(dir, { recursive: true })) {
      if (!/^\.(jpe?g|png|gif|webp|svg|mp3|wav|js|pdf)$/i.test(extname(file))) continue
      paths.push({ params: { asset: slug(post) + '/' + file }, props: { file: join(dir, file) } })
    }
  }
  return paths
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await readFile(props.file)), {
    headers: { 'Content-Type': mime.getType(props.file) ?? 'application/octet-stream' },
  })
