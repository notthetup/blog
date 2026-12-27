import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { load } from 'cheerio'
import { SaxesParser } from 'saxes'

const site = new URL('https://chinpen.net/blog/')
const files = new Set(readdirSync('dist', { recursive: true }))
const read = file => readFileSync(`dist/${file}`, 'utf8')
const pages = new Map()
const errors = new Set()

for (const file of files) {
  if (file.endsWith('.html')) pages.set(file, load(read(file)))
}

function checkLink(value, from) {
  const url = new URL(value, from)
  if (url.hostname !== site.hostname) return
  if (/^https?:\/\//.test(value) && url.pathname === '/') return // Personal homepage
  const path = decodeURIComponent(url.pathname)
  const relative = path.slice(site.pathname.length)
  const target = relative && !relative.endsWith('/') ? relative : relative + 'index.html'
  if (!path.startsWith(site.pathname) || !files.has(target)) {
    errors.add(`${from.pathname} links to missing ${path}`)
    return
  }
  const $ = pages.get(target)
  if ($ && url.hash) {
    const id = decodeURIComponent(url.hash.slice(1))
    if (!$('[id], a[name]').toArray().some(el => el.attribs.id === id || el.attribs.name === id)) {
      errors.add(`${from.pathname} links to missing ${path}${url.hash}`)
    }
  }
}

for (const [file, $] of pages) {
  const from = new URL(file.replace(/index\.html$/, ''), site)
  for (const attr of ['href', 'src', 'poster']) {
    $(`[${attr}]`).each((_, el) => checkLink($(el).attr(attr), from))
  }
  $('meta[property="og:image"], meta[name="twitter:image"]').each((_, el) => {
    const image = new URL($(el).attr('content'))
    checkLink(image.href, from)
  })
}

function xml(file, root, namespace) {
  const content = read(file)
  new SaxesParser({ xmlns: true }).write(content).close()
  const $ = load(content, { xml: true })
  assert.equal($(root).attr('xmlns'), namespace, file)
  return $
}

const archive = pages.get('index.html')
const posts = archive('a[data-post]').toArray().map(el => new URL(el.attribs.href, site).href)
assert.ok(posts.length, 'Archive has no posts')
assert.equal(new Set(posts).size, posts.length, 'Duplicate posts in archive')

const feed = xml('feed.xml', 'feed', 'http://www.w3.org/2005/Atom')
const entries = feed('entry').toArray().map(el => {
  const entry = feed(el)
  assert.ok(entry.find('id').text() && entry.find('title').text() && entry.find('content').text(), 'Incomplete Atom entry')
  const link = entry.find('link[rel="alternate"], link:not([rel])').attr('href')
  const html = load(entry.find('content').text())
  assert.equal(html('script, [data-demo], astro-island').length, 0, link)
  for (const attr of ['src', 'href']) {
    html(`[${attr}]`).each((_, el) => checkLink(new URL(el.attribs[attr]).href, new URL(link)))
  }
  return link
})
assert.deepEqual(entries, posts.slice(0, 20), 'Atom entries must match the latest posts')

const sitemap = xml('sitemap.xml', 'urlset', 'http://www.sitemaps.org/schemas/sitemap/0.9')
const urls = sitemap('url > loc').toArray().map(el => sitemap(el).text())
assert.deepEqual(urls.sort(), [site.href, new URL('about/', site).href, ...posts].sort(), 'Unexpected sitemap coverage')
for (const file of ['404.html', 'humans.txt', 'favicon.ico', 'googlee17a18e59a863057.html']) {
  assert.ok(files.has(file), `Missing ${file}`)
}
for (const link of archive('a[data-post]').toArray()) {
  const date = archive(link).find('time').attr('datetime').slice(0, 7).replace('-', '/')
  const path = link.attribs.href.slice(site.pathname.length)
  const redirect = pages.get(`${date}/${path}index.html`)
  assert.equal(redirect?.('a').attr('href'), link.attribs.href, `Dated redirect for ${path}`)
}
assert.equal(errors.size, 0, [...errors].join('\n'))
console.log(`Checked ${pages.size} pages, ${posts.length} posts, Atom and sitemap.`)
