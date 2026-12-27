import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(root, 'dist')
const fileEnv = loadEnv('production', root, '')
const rawSiteUrl = (process.env.VITE_SITE_URL || process.env.SITE_URL || fileEnv.VITE_SITE_URL || fileEnv.SITE_URL || '').trim()

const categoryIds = ['foundation', 'building', 'floor-decking', 'paving', 'cement', 'other-cement-materials']

const sections = ['', '#products', '#gallery', '#calculator', '#location', '#faq', '#contact']
const categoryUrls = categoryIds.map((id) => `#products/${id}`)

const normaliseSiteUrl = (value) => {
  if (!value) return ''
  try {
    const url = new URL(value)
    return `${url.origin}${url.pathname.replace(/\/?$/, '/')}`
  } catch {
    console.warn(`[seo] Ignoring invalid VITE_SITE_URL / SITE_URL value: ${value}`)
    return ''
  }
}

const siteUrl = normaliseSiteUrl(rawSiteUrl)

await mkdir(distDir, { recursive: true })

if (!siteUrl) {
  console.warn('[seo] VITE_SITE_URL is not set. dist/sitemap.xml was not generated and robots.txt has no Sitemap line.')
  console.warn('[seo] Set VITE_SITE_URL to the confirmed production URL before the final deployment build.')
  process.exit(0)
}

const today = new Date().toISOString().slice(0, 10)
const urls = [...sections, ...categoryUrls].map((suffix, index) => {
  const loc = `${siteUrl}${suffix}`
  const priority = index === 0 ? '1.0' : suffix.startsWith('#products/') ? '0.8' : '0.6'
  return `  <url>\n    <loc>${loc.replaceAll('&', '&amp;')}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`
})

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`

await writeFile(path.join(distDir, 'sitemap.xml'), sitemap)
await writeFile(path.join(distDir, 'robots.txt'), robots)
console.log(`[seo] Generated dist/sitemap.xml and dist/robots.txt for ${siteUrl}`)
