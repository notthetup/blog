import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

export const collections = {
  posts: defineCollection({
    loader: glob({
      base: './src/content/posts',
      pattern: '*/index.{md,mdx}',
      generateId: ({ entry }) => entry.split('/')[0],
    }),
    schema: z.object({
      title: z.string(),
      date: z.coerce.date(),
      draft: z.boolean().default(false),
      slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
    }),
  }),
}
