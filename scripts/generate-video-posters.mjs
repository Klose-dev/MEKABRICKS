import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const videosRoot = path.join(root, 'public', 'videos')
const postersRoot = path.join(videosRoot, 'posters')

const backgrounds = [
  'images/Building Blocks/WhatsApp Image 2026-12-26 at 23.35.50.jpeg',
  'images/Paving Blocks/WhatsApp Image 2026-12-26 at 23.35.35.jpeg',
  'images/cement/WhatsApp Image 2026-12-26 at 23.59.08.jpeg',
]

const width = 1200
const height = 675

const slugify = (name) => name
  .replace(/\.[^.]+$/, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')

const videoFiles = (await readdir(videosRoot, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.mp4'))
  .map((entry) => entry.name)
  .sort()

if (!videoFiles.length) {
  console.log('No MP4 files found in public/videos; no posters generated.')
  process.exit(0)
}

await mkdir(postersRoot, { recursive: true })

for (const [index, file] of videoFiles.entries()) {
  const backgroundPath = path.join(root, 'public', backgrounds[index % backgrounds.length])
  const background = await readFile(backgroundPath)
  const overlay = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#14191c" stop-opacity="0.5"/>
          <stop offset="1" stop-color="#14191c" stop-opacity="0.86"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#shade)"/>
      <circle cx="${width / 2}" cy="${height / 2 - 18}" r="62" fill="#f36b16"/>
      <path d="M${width / 2 - 15} ${height / 2 - 48} L${width / 2 + 32} ${height / 2 - 18} L${width / 2 - 15} ${height / 2 + 12} Z" fill="#ffffff"/>
      <text x="48" y="${height - 76}" fill="#ffffff" font-family="Arial, sans-serif" font-size="26" font-weight="700" letter-spacing="3">MEKABRICKS</text>
      <text x="48" y="${height - 40}" fill="#ffb077" font-family="Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="2">VIDEO ${String(index + 1).padStart(2, '0')}</text>
    </svg>
  `)

  const outputPath = path.join(postersRoot, `${slugify(file)}.webp`)
  await sharp(background)
    .rotate()
    .resize(width, height, { fit: 'cover' })
    .composite([{ input: overlay }])
    .webp({ quality: 78, effort: 4 })
    .toFile(outputPath)
  console.log(`Generated ${path.relative(root, outputPath)}`)
}
