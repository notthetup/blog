import type { APIRoute } from 'astro'
import { posts, slug, url } from '../lib/posts'

export const GET: APIRoute = async ({ site }) => {
  const paths = ['', 'about/', ...(await posts()).map(post => slug(post) + '/')]
  const urls = paths.map(path => `<url><loc>${new URL(url(path), site)}</loc></url>`)
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('\n')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } })
}
