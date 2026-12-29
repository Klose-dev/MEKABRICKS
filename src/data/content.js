import { Blocks, Check, Factory, MessageCircle, PackageCheck, ShieldCheck, Truck } from 'lucide-react'
import imageManifest from './imageManifest.js'

const baseUrl = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')

export const assetUrl = (path = '') => `${baseUrl}${String(path).replace(/^\/+/, '')}`

export const image = (fileName, folder) => assetUrl(folder
  ? `images/${encodeURIComponent(folder)}/${encodeURIComponent(fileName)}`
  : `images/${encodeURIComponent(fileName)}`)

export const responsiveImage = (fileName, folder) => {
  const entry = imageManifest[`${folder || ''}/${fileName}`]
  if (!entry?.variants?.length) return null
  return {
    srcSet: entry.variants.map((variant) => `${assetUrl(variant.src)} ${variant.width}w`).join(', '),
    width: entry.width,
    height: entry.height,
  }
}

export const whatsappPhoneNumber = '237658622178'
export const phoneDisplay = '+237 658 622 178'

const photoFiles = {
  foundation: [
    'WhatsApp Image 2026-12-28 at 04.12.58.jpeg', 'WhatsApp Image 2026-12-28 at 04.12.58 (1).jpeg',
    'WhatsApp Image 2026-12-28 at 04.27.07.jpeg',
  ],
  building: [
    'WhatsApp Image 2026-12-26 at 23.35.45 (1).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.46 (1).jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.46 (2).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.46.jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.47 (1).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.47.jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.48 (1).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.48 (2).jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.48 (3).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.48.jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.49 (1).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.49 (2).jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.49 (4).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.49.jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.50.jpeg', 'WhatsApp Image 2026-12-26 at 23.59.15.jpeg',
    'WhatsApp Image 2026-12-28 at 04.25.20.jpeg', 'WhatsApp Image 2026-12-28 at 04.25.21.jpeg',
    'vibrated block 2.jpeg', 'vibrated blocks 1.jpeg',
  ],
  decking: [
    'dacking.jpeg',
    'WhatsApp Image 2026-12-27 at 00.24.38.jpeg', 'WhatsApp Image 2026-12-27 at 00.24.39.jpeg',
    'WhatsApp Image 2026-12-27 at 00.24.40.jpeg',
    'WhatsApp Image 2026-12-27 at 00.24.41 (1).jpeg', 'WhatsApp Image 2026-12-27 at 00.24.41 (2).jpeg',
    'WhatsApp Image 2026-12-27 at 00.24.41 (3).jpeg', 'WhatsApp Image 2026-12-27 at 00.24.42.jpeg',
    'WhatsApp Image 2026-12-27 at 00.24.42 (1).jpeg', 'vibrated.44.jpeg',
  ],
  cement: [
    'WhatsApp Image 2026-12-26 at 23.59.06.jpeg', 'WhatsApp Image 2026-12-26 at 23.59.07 (1).jpeg',
    'WhatsApp Image 2026-12-26 at 23.59.07 (2).jpeg', 'WhatsApp Image 2026-12-26 at 23.59.07 (3).jpeg',
    'WhatsApp Image 2026-12-26 at 23.59.07.jpeg', 'WhatsApp Image 2026-12-26 at 23.59.08 (1).jpeg',
    'WhatsApp Image 2026-12-26 at 23.59.08 (2).jpeg', 'WhatsApp Image 2026-12-26 at 23.59.08 (3).jpeg',
    'WhatsApp Image 2026-12-26 at 23.59.08.jpeg', 'WhatsApp Image 2026-12-26 at 23.59.09 (1).jpeg',
    'WhatsApp Image 2026-12-26 at 23.59.09 (2).jpeg', 'WhatsApp Image 2026-12-26 at 23.59.09 (3).jpeg',
    'WhatsApp Image 2026-12-26 at 23.59.09.jpeg',
  ],
  paving: [
    'paving-blocks-main.png',
    'WhatsApp Image 2026-12-26 at 23.35.30 (1).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.30 (2).jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.30.jpeg', 'WhatsApp Image 2026-12-26 at 23.35.31.jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.32.jpeg', 'WhatsApp Image 2026-12-26 at 23.35.33 (1).jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.33.jpeg', 'WhatsApp Image 2026-12-26 at 23.35.34 (1).jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.34 (2).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.34 (3).jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.34 (4).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.34.jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.35 (1).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.35 (2).jpeg',
    'WhatsApp Image 2026-12-26 at 23.35.35 (3).jpeg', 'WhatsApp Image 2026-12-26 at 23.35.35.jpeg',
    'WhatsApp Image 2026-12-28 at 04.55.56.jpeg', 'WhatsApp Image 2026-12-28 at 04.56.00.jpeg',
    'WhatsApp Image 2026-12-28 at 04.56.01 (1).jpeg', 'WhatsApp Image 2026-12-28 at 04.56.01.jpeg',
    'WhatsApp Image 2026-12-28 at 04.56.02.jpeg', 'WhatsApp Image 2026-12-28 at 04.56.03 (1).jpeg',
    'WhatsApp Image 2026-12-28 at 04.56.03.jpeg', 'WhatsApp Image 2026-12-28 at 04.56.04 (1).jpeg',
    'WhatsApp Image 2026-12-28 at 04.56.04 (2).jpeg', 'WhatsApp Image 2026-12-28 at 04.56.04.jpeg',
    'WhatsApp Image 2026-12-28 at 04.56.05 (1).jpeg', 'WhatsApp Image 2026-12-28 at 04.56.05 (2).jpeg',
    'WhatsApp Image 2026-12-28 at 04.56.05.jpeg',
  ],
}

const catalogue = [
  { id: 'foundation', name: 'Foundation blocks', folder: 'foundation blocks', files: photoFiles.foundation },
  { id: 'building', name: 'Building blocks', folder: 'Building Blocks', files: photoFiles.building },
  { id: 'floor-decking', name: 'Floor decking blocks', folder: 'Floor decking blocks', files: photoFiles.decking, mainImage: 'dacking.jpeg' },
  { id: 'paving', name: 'Paving blocks', folder: 'Paving Blocks', files: photoFiles.paving, mainImage: 'paving-blocks-main.png' },
  { id: 'cement', name: 'Cement', folder: 'cement', files: photoFiles.cement },
]

export const products = catalogue.map(({ id, name, folder, files, mainImage }) => {
  const items = files.map((file, index) => ({
    id: `${id}-photo-${index + 1}`,
    image: image(file, folder),
    imageData: responsiveImage(file, folder),
    size: null,
    price: null,
    photoNumber: index + 1,
    labelKey: id === 'floor-decking' && index === 0 ? 'dackingBlockLabel' : null,
  }))
  return {
    id,
    name,
    detail: 'Reference photographs; product details are confirmed by request.',
    image: mainImage ? image(mainImage, folder) : items[0]?.image || null,
    imageData: mainImage ? responsiveImage(mainImage, folder) : items[0]?.imageData || null,
    alt: name,
    imageFit: 'cover',
    items,
  }
})

const aboutPhoto = responsiveImage('WhatsApp Image 2026-12-26 at 23.35.50.jpeg', 'Building Blocks')
export const photos = {
  about: image('WhatsApp Image 2026-12-26 at 23.35.50.jpeg', 'Building Blocks'),
  aboutData: aboutPhoto,
}

const heroFiles = [
  ['WhatsApp Image 2026-12-26 at 23.35.50.jpeg', 'Building Blocks'],
  ['WhatsApp Image 2026-12-26 at 23.35.35.jpeg', 'Paving Blocks'],
]

export const heroSlides = heroFiles.map(([file, folder]) => {
  const imageData = responsiveImage(file, folder)
  return {
    src: image(file, folder),
    srcSet: imageData?.srcSet,
    width: imageData?.width,
    height: imageData?.height,
  }
})

export const logo = assetUrl('mekabricks-logo.webp')

// Fill these in only after the business confirms the destination.
export const business = {
  address: '',
  hours: '',
  email: 'Couragemenumeka@gmail.com',
  instagram: '',
  tiktok: 'https://www.tiktok.com/@mekabricks?_r=1&_t=ZP-9CZs4JjXfrz',
}

export const benefits = [
  { icon: ShieldCheck, title: 'Made to last', text: 'Quality materials for a stronger, more dependable build.' },
  { icon: Factory, title: 'Made by us', text: 'Consistent concrete products from our own production.' },
  { icon: PackageCheck, title: 'Ready when you are', text: 'Clear quotes and dependable supply for each order.' },
  { icon: Truck, title: 'Delivered to site', text: 'Transport arranged for your project and location.' },
]

// Attention-grabbing material descriptions for category cards and their sub-images.
// Each names the block type and highlights MEKABRICKS vibrated blocks.
const materialCaptionKeys = {
  foundation: ['materialFoundation1', 'materialFoundation2', 'materialFoundation3'],
  building: ['materialBuilding1', 'materialBuilding2', 'materialBuilding3'],
  'floor-decking': ['materialDecking1', 'materialDecking2', 'materialDecking3'],
  paving: ['materialPaving1', 'materialPaving2', 'materialPaving3'],
  cement: ['materialCement1', 'materialCement2', 'materialCement3'],
}

export const materialCaptionKey = (categoryId, index) => {
  const keys = materialCaptionKeys[categoryId]
  return keys ? keys[index % keys.length] : null
}

export const galleryImages = products.flatMap((product) => product.items.map((item, index) => ({
  name: `${product.name} · Photo ${index + 1}`,
  src: item.image,
})))

export const whatsappLink = (message) =>
  `https://wa.me/${whatsappPhoneNumber}?text=${encodeURIComponent(message)}`

export const steps = [
  { icon: Blocks, title: 'Choose your products', text: 'Tell us what you need and how many.' },
  { icon: MessageCircle, title: 'Get a clear quote', text: 'We will confirm pricing and availability.' },
  { icon: Truck, title: 'Plan your delivery', text: 'Choose a delivery date that works for site.' },
  { icon: Check, title: 'Build with confidence', text: 'Your order arrives ready for the next step.' },
]
