import { access, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const failures = []

const check = async (condition, message) => {
  if (!condition) failures.push(message)
}

const exists = async (relativePath) => {
  try {
    await access(path.join(root, relativePath))
    return true
  } catch {
    return false
  }
}

const contentSource = await readFile(path.join(root, 'src/data/content.js'), 'utf8')
const manifestSource = await readFile(path.join(root, 'src/data/imageManifest.js'), 'utf8')
const manifest = (await import('../src/data/imageManifest.js')).default
const productDetails = (await import('../src/data/productDetails.js')).productDetails
const legalCopy = (await import('../src/data/legalCopy.js')).legalCopy
const uiCopy = (await import('../src/data/uiCopy.js')).default
const { videos } = await import('../src/data/videos.js')
const { products, materialCaptionKey } = await import('../src/data/content.js')

const productIds = ['foundation', 'building', 'floor-decking', 'paving', 'cement', 'other-cement-materials']
const languages = ['en', 'fr']

for (const language of languages) {
  for (const id of productIds) {
    const detail = productDetails[language]?.[id]
    check(Boolean(detail), `Missing product detail: ${language}/${id}`)
    check(detail?.faqs?.length >= 2, `Category FAQ must have at least 2 entries: ${language}/${id}`)
    check(detail?.applications?.length >= 2, `Category applications must have at least 2 entries: ${language}/${id}`)
  }
  for (const doc of ['privacy', 'terms']) {
    const legal = legalCopy[language]?.[doc]
    check(legal?.sections?.length >= 3, `Missing or short legal document: ${language}/${doc}`)
  }
}

const englishKeys = Object.keys(uiCopy.en)
const frenchKeys = Object.keys(uiCopy.fr)
check(englishKeys.length === frenchKeys.length, 'English and French UI copy have different key counts')
for (const key of englishKeys) check(Boolean(uiCopy.fr[key]), `Missing French UI string: ${key}`)
for (const key of frenchKeys) check(Boolean(uiCopy.en[key]), `Missing English UI string: ${key}`)

for (const [key, entry] of Object.entries(manifest)) {
  const fileName = key.split('/').pop()
  check(contentSource.includes(fileName), `Manifest image is not referenced from content.js: ${key}`)
  for (const variant of entry.variants) {
    if (!variant.src.startsWith('images/optimized/')) {
      failures.push(`Unexpected optimized variant path: ${variant.src}`)
      continue
    }
    const onDisk = path.join('public', variant.src)
    if (!(await exists(onDisk))) failures.push(`Missing optimized image file: ${onDisk}`)
  }
}

for (const video of videos) {
  check(await exists(path.join('public', video.file)), `Missing video file: ${video.file}`)
  check(await exists(path.join('public', video.posterFile)), `Missing video poster: ${video.posterFile}`)
  check(Boolean(uiCopy.en[video.titleKey] && uiCopy.fr[video.titleKey]), `Missing bilingual video title: ${video.titleKey}`)
}

for (const product of products) {
  if (!materialCaptionKey(product.id, 0)) continue
  for (let index = 0; index < 3; index++) {
    const key = materialCaptionKey(product.id, index)
    check(Boolean(key), `Missing material description key: ${product.id} #${index + 1}`)
    for (const language of languages) {
      const copy = uiCopy[language]?.[key]
      check(Boolean(copy), `Missing material description: ${language}/${key}`)
      const phrase = language === 'en' ? /vibrated blocks?/i : /blocs? vibrés?/i
      check(phrase.test(copy || ''), `Material description must mention vibrated block: ${language}/${key}`)
      check(!/[-–—]/.test(copy || ''), `Material description must not use a dash to link words: ${language}/${key}`)
    }
  }
}

check(manifestSource.includes('export default'), 'Image manifest is not an ES module export')
check(await exists('public/robots.txt'), 'Missing public/robots.txt')
check(contentSource.includes('whatsappPhoneNumber'), 'WhatsApp phone number export missing')
check(await exists('index.html'), 'Missing index.html')
check((await readFile(path.join(root, 'index.html'), 'utf8')).includes('application/ld+json') === false, 'index.html should not duplicate runtime JSON-LD')
check((await readFile(path.join(root, 'src/lib/seo.js'), 'utf8')).includes('application/ld+json'), 'Runtime JSON-LD generation missing from seo.js')

if (failures.length) {
  console.error('Site checks failed:')
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}

console.log(`Site checks passed: ${Object.keys(manifest).length} images, ${videos.length} videos, ${productIds.length} categories, ${englishKeys.length} bilingual UI strings.`)
