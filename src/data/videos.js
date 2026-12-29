import { assetUrl } from './content.js'

// Each entry pairs a file in public/videos/ with its generated poster in public/videos/posters/.
// Run `npm run posters:videos` after adding or renaming videos, then update this list.
const videoFiles = [
  ['WhatsApp Video 2026-12-28 at 04.43.53.mp4', 'whatsapp-video-2026-12-28-at-04-43-53.webp'],
  ['WhatsApp Video 2026-12-28 at 04.46.08.mp4', 'whatsapp-video-2026-12-28-at-04-46-08.webp'],
  ['WhatsApp Video 2026-12-28 at 04.53.36.mp4', 'whatsapp-video-2026-12-28-at-04-53-36.webp'],
  ['WhatsApp Video 2026-12-28 at 04.55.41.mp4', 'whatsapp-video-2026-12-28-at-04-55-41.webp'],
]

export const videos = videoFiles.map(([file, poster], index) => ({
  id: `video-${index + 1}`,
  titleKey: `videoTitle${index + 1}`,
  file: `videos/${file}`,
  posterFile: `videos/posters/${poster}`,
  src: assetUrl(`videos/${encodeURIComponent(file)}`),
  poster: assetUrl(`videos/posters/${encodeURIComponent(poster)}`),
  width: 1200,
  height: 675,
}))
