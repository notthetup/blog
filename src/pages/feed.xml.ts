import mdx from '@astrojs/mdx/server.js'
import vue from '@astrojs/vue/server.js'
import type { APIRoute } from 'astro'
import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { render } from 'astro:content'
import { load } from 'cheerio'
import { posts, slug, url } from '../lib/posts'
import { author, title } from '../lib/site'

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export const GET: APIRoute = async ({ site }) => {
  const home = new URL(url(), site)
  const container = await AstroContainer.create()
  container.addServerRenderer({ name: 'astro:jsx', renderer: mdx })
  container.addServerRenderer({ name: '@astrojs/vue', renderer: vue })
  const recent = (await posts()).slice(0, 20)
  const entries = await Promise.all(recent.map(async post => {
    const link = new URL(slug(post) + '/', home)
    const { Content } = await render(post)
    const $ = load(await container.renderToString(Content), null, false)
    $('[data-demo], astro-island, iframe').replaceWith(`<a href="${link}">Try the demo on the blog</a>`)
    $('script, style, link, input, button').remove()
    for (const attr of ['src', 'href']) {
      $(`[${attr}]`).each((_, el) => {
        $(el).attr(attr, new URL($(el).attr(attr)!, link).href)
      })
    }
    $('img').removeAttr('srcset')
    return `<entry>
  <title>${escape(post.data.title)}</title>
  <id>${link}</id>
  <link rel="alternate" href="${link}"/>
  <updated>${post.data.date.toISOString()}</updated>
  <content type="html">${escape($.html())}</content>
</entry>`
  }))
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
<title>${escape(title)}</title>
<author><name>${escape(author)}</name></author>
<id>${home}</id>
<link rel="self" href="${home}feed.xml"/>
<link rel="alternate" href="${home}"/>
<updated>${recent[0].data.date.toISOString()}</updated>
${entries.join('\n')}
</feed>`, { headers: { 'Content-Type': 'application/atom+xml' } })
}
