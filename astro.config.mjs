import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import vue from '@astrojs/vue'
import { unified } from '@astrojs/markdown-remark'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

export default defineConfig({
  site: 'https://chinpen.net',
  base: '/blog/',
  integrations: [mdx(), vue()],
  markdown: {
    processor: unified({
      smartypants: false,
      remarkPlugins: [[remarkMath, { singleDollarTextMath: false }]],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: { theme: 'snazzy-light' },
  },
})
