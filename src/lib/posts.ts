import { getCollection, type CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'posts'>
export const slug = (post: Post) => post.data.slug ?? post.id
export const url = (path = '') => import.meta.env.BASE_URL + path.replace(/^\//, '')

export async function posts() {
  const entries = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft)
  const routes = new Set(['about', 'tags', 'img', 'googlee17a18e59a863057'])
  for (const post of entries) {
    const route = slug(post)
    if (routes.has(route)) throw new Error(`Duplicate or reserved post route: ${route}`)
    routes.add(route)
  }
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id))
}
