import { business, heroSlides, logo, products, whatsappPhoneNumber } from '../data/content.js'
import { productDetail } from '../data/productDetails.js'
import uiCopy from '../data/uiCopy.js'

const categoryKeys = {
  foundation: 'categoryFoundation',
  building: 'categoryBuilding',
  'floor-decking': 'categoryDecking',
  paving: 'categoryPaving',
  cement: 'categoryCement',
  'other-cement-materials': 'categoryOther',
}

const defaults = {
  en: {
    title: 'MEKABRICKS | Concrete Products & Building Materials',
    description: 'Quality concrete blocks, paving stones and building materials made for projects across Cameroon.',
    locale: 'en_CM',
  },
  fr: {
    title: 'MEKABRICKS | Produits en béton et matériaux de construction',
    description: 'Blocs en béton, pavés et matériaux de construction de qualité pour vos projets au Cameroun.',
    locale: 'fr_CM',
  },
}

const absolute = (path) => new URL(path, window.location.origin).href

const setMeta = (selector, value) => {
  const node = document.head.querySelector(selector)
  if (node && value) node.setAttribute('content', value)
}

const setLink = (selector, rel, href) => {
  let node = document.head.querySelector(selector)
  if (!node) {
    node = document.createElement('link')
    node.setAttribute('rel', rel)
    document.head.appendChild(node)
  }
  node.setAttribute('href', href)
}

export const applySeo = ({ language, categoryId = null }) => {
  const copy = uiCopy[language] || uiCopy.en
  const fallback = defaults[language] || defaults.en
  const category = categoryId ? products.find((product) => product.id === categoryId) : null
  const detail = category ? productDetail(language, category.id) : null
  const categoryName = category ? copy[categoryKeys[category.id]] || category.name : null

  const title = category
    ? `${categoryName} | MEKABRICKS`
    : fallback.title
  const description = category && detail
    ? `${detail.tagline} ${detail.description}`.slice(0, 300)
    : fallback.description
  const baseUrl = `${window.location.origin}${window.location.pathname}${window.location.search}`
  const canonicalUrl = category ? `${baseUrl}#products/${category.id}` : baseUrl
  const socialImage = absolute(heroSlides[0] || logo)

  document.title = title
  setMeta('meta[name="description"]', description)
  setMeta('meta[property="og:title"]', title)
  setMeta('meta[property="og:description"]', description)
  setMeta('meta[property="og:url"]', canonicalUrl)
  setMeta('meta[property="og:locale"]', fallback.locale)
  setMeta('meta[property="og:image"]', socialImage)
  setMeta('meta[name="twitter:title"]', title)
  setMeta('meta[name="twitter:description"]', description)
  setMeta('meta[name="twitter:image"]', socialImage)
  setLink('link[rel="canonical"]', 'canonical', canonicalUrl)

  const origin = window.location.origin
  const siteUrl = `${origin}${window.location.pathname}`
  const businessId = `${origin}/#business`
  const graph = [
    {
      '@type': 'LocalBusiness',
      '@id': businessId,
      name: 'MEKABRICKS',
      url: siteUrl,
      telephone: `+${whatsappPhoneNumber}`,
      email: business.email || undefined,
      image: absolute(logo),
      description: fallback.description,
      areaServed: ['Cameroon', 'Yaoundé', 'Douala'],
      knowsLanguage: ['en', 'fr'],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: `+${whatsappPhoneNumber}`,
        email: business.email || undefined,
        contactType: 'sales',
        availableLanguage: ['English', 'French'],
      },
      address: business.address || undefined,
      openingHours: business.hours || undefined,
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: copy.footerProducts,
        itemListElement: products.map((product) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Product',
            name: copy[categoryKeys[product.id]] || product.name,
            category: copy.footerProducts,
          },
        })),
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      url: siteUrl,
      name: 'MEKABRICKS',
      inLanguage: language,
      publisher: { '@id': businessId },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [1, 2, 3, 4, 5, 6, 7, 8].map((number) => ({
        '@type': 'Question',
        name: copy[`faqQuestion${number}`],
        acceptedAnswer: { '@type': 'Answer', text: copy[`faqAnswer${number}`] },
      })),
    },
  ]

  if (category && detail) {
    graph.push({
      '@type': 'CollectionPage',
      name: `${categoryName} | MEKABRICKS`,
      description,
      url: canonicalUrl,
      inLanguage: language,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@type': 'Product', name: categoryName, category: detail.type },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: category.items.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.labelKey ? copy[item.labelKey] : `${categoryName} · ${copy.referencePhoto} ${index + 1}`,
          image: absolute(item.image),
        })),
      },
    })
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'MEKABRICKS', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: categoryName, item: canonicalUrl },
      ],
    })
  }

  let script = document.getElementById('mekabricks-structured-data')
  if (!script) {
    script = document.createElement('script')
    script.id = 'mekabricks-structured-data'
    script.type = 'application/ld+json'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
}
