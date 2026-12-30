import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Blocks,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Copy,
  Download,
  Factory,
  ImageOff,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Plus,
  Ruler,
  Scale,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Star,
  Sun,
  Truck,
  X,
} from 'lucide-react'
import {
  assetUrl,
  business,
  materialCaptionKey,
  heroSlides,
  logo,
  phoneDisplay,
  photos,
  products,
  whatsappLink,
  whatsappPhoneNumber,
} from './data/content.js'
import { legalCopy } from './data/legalCopy.js'
import { productDetail } from './data/productDetails.js'
import uiCopy from './data/uiCopy.js'
import ImageWithFallback from './components/ui/ImageWithFallback.jsx'
import DitherTransition from './components/ui/DitherTransition.jsx'
import './index.css'
import { withTransition } from './lib/transition.js'
import { useReveal } from './hooks/useReveal.js'
import {
  analyticsConfigured,
  getAnalyticsConsent,
  initAnalytics,
  setAnalyticsConsent,
  trackEvent,
} from './lib/analytics.js'
import {
  copyText,
  createQuoteReference,
  downloadTextFile,
  loadQuoteItems,
  loadQuoteReference,
  saveQuoteItems,
  saveQuoteReference,
} from './lib/quote.js'
import { applySeo } from './lib/seo.js'

const navigation = [
  ['home', 'navHome'],
  ['about', 'navAbout'],
  ['products', 'navProducts'],
  ['gallery', 'navGallery'],
  ['calculator', 'navCalculator'],
  ['feedback', 'navFeedback'],
  ['contact', 'navContact'],
]

const sectionIds = new Set(navigation.map(([id]) => id))
const FAQ_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8]
const COMPARE_IDS = ['foundation', 'building', 'floor-decking', 'paving']
const SAVED_CATEGORIES_KEY = 'mekabricks-saved-categories-v1'
const HERO_IMAGE_SIZES = '(max-width: 720px) 100vw, 70vw'
const basePath = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')

const categoryKeys = {
  foundation: 'categoryFoundation',
  building: 'categoryBuilding',
  'floor-decking': 'categoryDecking',
  paving: 'categoryPaving',
  cement: 'categoryCement',
}

function loadSavedCategories() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_CATEGORIES_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter((id) => products.some((product) => product.id === id)) : []
  } catch {
    return []
  }
}

function saveSavedCategories(ids) {
  try {
    if (ids.length) localStorage.setItem(SAVED_CATEGORIES_KEY, JSON.stringify(ids))
    else localStorage.removeItem(SAVED_CATEGORIES_KEY)
  } catch {
    // Saved categories still work for this visit when storage is unavailable.
  }
}

function parseHashRoute(rawHash) {
  const raw = rawHash.replace(/^#/, '')
  if (!raw) return null
  let decoded = raw
  try {
    decoded = decodeURIComponent(raw)
  } catch {
    // Keep the undecoded hash when it is malformed.
  }
  const [section, ...rest] = decoded.split('/')
  if (section === 'products') {
    const category = rest[0] && products.some((product) => product.id === rest[0]) ? rest[0] : null
    return { section: 'products', category, target: 'products', fromPath: false }
  }
  if (section === 'gallery') {
    const galleryFilter = rest[0] && products.some((product) => product.id === rest[0]) ? rest[0] : 'all'
    return { section: 'gallery', category: null, galleryFilter, target: 'gallery', fromPath: false }
  }
  if (section === 'quote-list') return { section: 'products', category: null, target: 'quote-list', fromPath: false }
  if (sectionIds.has(section)) return { section, category: null, target: section, fromPath: false }
  return null
}

function parseLocationRoute() {
  if (typeof window === 'undefined') return { section: 'home', category: null, target: 'home', fromPath: false }
  const hashRoute = parseHashRoute(window.location.hash)
  if (hashRoute) return hashRoute

  const path = window.location.pathname
  const relativePath = path.startsWith(basePath) ? path.slice(basePath.length) : path.replace(/^\/+/, '')
  const match = relativePath.match(/^products\/([^/]+)\/?$/)
  if (match) {
    let id = match[1]
    try {
      id = decodeURIComponent(id)
    } catch {
      // Use the raw id when decoding fails.
    }
    if (products.some((product) => product.id === id)) {
      return { section: 'products', category: id, target: 'products', fromPath: true }
    }
  }
  return { section: 'home', category: null, target: 'home', fromPath: false }
}

function App() {
  useReveal()
  const reduceMotion = useReducedMotion()
  const [initialRoute] = useState(parseLocationRoute)
  const [booting] = useState(false)
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('mekabricks-language') === 'fr' ? 'fr' : 'en'
    } catch {
      return 'en'
    }
  })
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('mekabricks-theme')
      if (saved === 'light' || saved === 'dark') return saved
    } catch {
      // Use the device preference when browser storage is unavailable.
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const [activeSection, setActiveSection] = useState(initialRoute.section)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState(initialRoute.category)
  const [basket, setBasket] = useState(loadQuoteItems)
  const [quoteReference, setQuoteReference] = useState(loadQuoteReference)
  const [quoteStatus, setQuoteStatus] = useState('')
  const [savedCategories, setSavedCategories] = useState(loadSavedCategories)
  const [searchTerm, setSearchTerm] = useState('')
  const [savedOnly, setSavedOnly] = useState(false)
  const [compareOpen, setCompareOpen] = useState(false)
  const [legalOpen, setLegalOpen] = useState(null)
  const [analyticsConsent, setAnalyticsConsentState] = useState(() => (analyticsConfigured ? getAnalyticsConsent() : null))
  const [heroSlide, setHeroSlide] = useState(0)
  const [retiringHeroSlide, setRetiringHeroSlide] = useState(null)
  const [heroPaused, setHeroPaused] = useState(false)
  const [galleryFilter, setGalleryFilter] = useState(initialRoute.galleryFilter || 'all')
  const [galleryLimit, setGalleryLimit] = useState(24)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [wallLength, setWallLength] = useState('10')
  const [wallHeight, setWallHeight] = useState('3')
  const [openings, setOpenings] = useState('4')
  const [waste, setWaste] = useState('5')
  const [blockLength, setBlockLength] = useState('40')
  const [blockHeight, setBlockHeight] = useState('20')
  const [mortarJoint, setMortarJoint] = useState('10')
  const [contactName, setContactName] = useState('')
  const [projectLocation, setProjectLocation] = useState('')
  const [enquiry, setEnquiry] = useState('')
  const [feedbackRating, setFeedbackRating] = useState(0)
  const [feedbackHover, setFeedbackHover] = useState(0)
  const [feedbackName, setFeedbackName] = useState('')
  const [feedbackMessage, setFeedbackMessage] = useState('')
  const [feedbackStatus, setFeedbackStatus] = useState('')
  const [footerVisible, setFooterVisible] = useState(false)
  const [contactStatus, setContactStatus] = useState('')
  const [contactSent, setContactSent] = useState(false)
  const [feedbackSent, setFeedbackSent] = useState(false)
  const menuButtonRef = useRef(null)
  const scrollProgressRef = useRef(null)
  const footerRef = useRef(null)
  const categoryHeadingRef = useRef(null)
  const lightboxRef = useRef(null)
  const lightboxTriggerRef = useRef(null)
  const legalDialogRef = useRef(null)
  const touchStartX = useRef(null)
  const touchStartY = useRef(null)
  const touchStartAt = useRef(0)
  const heroRequest = useRef(0)
  const retireHeroTimer = useRef(0)

  useEffect(() => () => window.clearTimeout(retireHeroTimer.current), [])

  useEffect(() => {
    if (!quoteStatus) return undefined
    const timer = window.setTimeout(() => setQuoteStatus(''), 4200)
    return () => window.clearTimeout(timer)
  }, [quoteStatus])

  useEffect(() => {
    const bar = scrollProgressRef.current
    if (!bar) return undefined
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      bar.style.transform = `scaleX(${progress.toFixed(4)})`
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [menuOpen])

  const activateHeroSlide = (index) => {
    window.clearTimeout(retireHeroTimer.current)
    setRetiringHeroSlide(heroSlide)
    setHeroSlide(index)
    retireHeroTimer.current = window.setTimeout(() => setRetiringHeroSlide(null), 920)
  }

  const goToHeroSlide = (index) => {
    if (index === heroSlide) {
      heroRequest.current += 1
      return
    }
    const existing = document.querySelector(`.hero-slide[data-slide-index="${index}"]`)
    if (existing?.complete && existing.naturalWidth > 0) {
      heroRequest.current += 1
      activateHeroSlide(index)
      return
    }
    const slide = heroSlides[index]
    const request = ++heroRequest.current
    const image = new window.Image()
    image.decoding = 'async'
    image.onload = () => { if (request === heroRequest.current) activateHeroSlide(index) }
    image.onerror = () => { if (request === heroRequest.current) activateHeroSlide(index) }
    if (slide.srcSet) {
      image.sizes = HERO_IMAGE_SIZES
      image.srcset = slide.srcSet
    }
    image.src = slide.src
  }

  const c = (key) => uiCopy[language][key] || uiCopy.en[key] || key
  const categoryName = (product) => c(categoryKeys[product.id] || 'categoryCement')

  const itemLabel = (product, item, index) => {
    if (item.labelKey) return c(item.labelKey)
    return item.size || `${c('referencePhoto')} ${index + 1}`
  }

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem('mekabricks-language', language)
    } catch {
      // Language selection still works for this visit.
    }
  }, [language])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('mekabricks-theme', theme)
    } catch {
      // Theme selection still works for this visit.
    }
  }, [theme])

  useEffect(() => {
    applySeo({ language, categoryId: activeCategory })
  }, [language, activeCategory])

  useEffect(() => {
    initAnalytics()
  }, [analyticsConsent])

  useEffect(() => {
    saveQuoteItems(basket)
  }, [basket])

  useEffect(() => {
    if (basket.length && !quoteReference) {
      const reference = createQuoteReference()
      setQuoteReference(reference)
      saveQuoteReference(reference)
    } else if (!basket.length && quoteReference) {
      setQuoteReference(null)
      saveQuoteReference(null)
    }
  }, [basket.length, quoteReference])

  useEffect(() => {
    saveSavedCategories(savedCategories)
  }, [savedCategories])

  useEffect(() => {
    if (initialRoute.section === 'home' && !initialRoute.fromPath) {
      window.scrollTo(0, 0)
      return undefined
    }
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(initialRoute.target)?.scrollIntoView({ block: 'start' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const syncFromLocation = () => {
      const route = parseLocationRoute()
      if (!route) return
      setActiveSection(route.section)
      setActiveCategory(route.category)
      if (route.section === 'gallery') setGalleryFilter(route.galleryFilter || 'all')
      setMenuOpen(false)
      requestAnimationFrame(() => document.getElementById(route.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
    window.addEventListener('popstate', syncFromLocation)
    window.addEventListener('hashchange', syncFromLocation)
    return () => {
      window.removeEventListener('popstate', syncFromLocation)
      window.removeEventListener('hashchange', syncFromLocation)
    }
  }, [])

  useEffect(() => {
    const sectionNodes = navigation
      .map(([id]) => document.getElementById(id))
      .filter(Boolean)
    if (!('IntersectionObserver' in window)) return undefined

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActiveSection(visible.target.id)
    }, { rootMargin: '-105px 0px -58% 0px', threshold: [0, 0.15, 0.35, 0.6] })

    sectionNodes.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!footerRef.current || !('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), { threshold: 0.02 })
    observer.observe(footerRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  useEffect(() => {
    const dialog = legalDialogRef.current
    if (!dialog) return
    if (legalOpen && !dialog.open) dialog.showModal()
    if (!legalOpen && dialog.open) dialog.close()
  }, [legalOpen])

  useEffect(() => {
    if (heroPaused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => goToHeroSlide((heroSlide + 1) % heroSlides.length), 6500)
    return () => window.clearInterval(timer)
  }, [heroPaused, heroSlide])

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    let idleId = 0
    let timerId = 0
    let cancelled = false
    const preloadRemainingSlides = () => {
      if (cancelled) return
      heroSlides.slice(1).forEach((slide) => {
        const image = new window.Image()
        image.decoding = 'async'
        if (slide.srcSet) {
          image.sizes = HERO_IMAGE_SIZES
          image.srcset = slide.srcSet
        }
        image.src = slide.src
      })
    }
    const schedule = () => {
      if (cancelled) return
      if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(preloadRemainingSlides, { timeout: 2500 })
      else timerId = window.setTimeout(preloadRemainingSlides, 1200)
    }
    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener('load', schedule)
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId)
      if (timerId) window.clearTimeout(timerId)
    }
  }, [])

  useEffect(() => {
    if (lightboxIndex === null) return undefined
    lightboxRef.current?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeLightbox()
      if (event.key === 'ArrowLeft') moveLightbox(-1)
      if (event.key === 'ArrowRight') moveLightbox(1)
      if (event.key === 'Tab') {
        const controls = lightboxRef.current?.querySelectorAll('button')
        if (!controls?.length) return
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && (document.activeElement === first || document.activeElement === lightboxRef.current)) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxIndex])

  const wallArea = Math.max(0, Number(wallLength) * Number(wallHeight))
  const openingArea = Math.max(0, Number(openings))
  const netArea = wallArea - openingArea
  const blockL = Number(blockLength) / 100
  const blockH = Number(blockHeight) / 100
  const jointM = Number(mortarJoint) / 1000
  const blockFaceArea = (blockL + jointM) * (blockH + jointM)
  const blocksPerSqm = blockFaceArea > 0 ? 1 / blockFaceArea : 0
  const estimateInvalid = ![wallArea, openingArea, Number(waste), blockL, blockH, jointM].every(Number.isFinite)
    || Number(wallLength) <= 0
    || Number(wallHeight) <= 0
    || openingArea < 0
    || openingArea >= wallArea
    || Number(waste) < 0
    || blockL <= 0
    || blockH <= 0
    || jointM < 0
    || blockFaceArea <= 0
  const blocksBeforeWaste = estimateInvalid ? 0 : Math.ceil(netArea * blocksPerSqm)
  const wasteBlocks = estimateInvalid ? 0 : Math.max(0, Math.ceil(netArea * blocksPerSqm * (Number(waste) / 100)))
  const estimatedBlocks = estimateInvalid ? 0 : Math.ceil(netArea * blocksPerSqm * (1 + Number(waste) / 100))
  const rollingEstimate = useRollingNumber(estimatedBlocks)

  const galleryImages = useMemo(() => products.flatMap((product) => product.items.map((item, index) => ({
    id: item.id,
    src: item.image,
    imageData: item.imageData,
    categoryId: product.id,
    itemIndex: index,
    category: categoryName(product),
    caption: `${categoryName(product)} · ${item.labelKey ? c(item.labelKey) : `${c('referencePhoto')} ${index + 1}`}`,
  }))), [language])

  const visibleGallery = galleryFilter === 'all'
    ? galleryImages
    : galleryImages.filter((item) => item.categoryId === galleryFilter)
  const currentLightboxImage = lightboxIndex === null ? null : visibleGallery[lightboxIndex]

  const filteredProducts = products.filter((product) => {
    if (savedOnly && !savedCategories.includes(product.id)) return false
    const query = searchTerm.trim().toLowerCase()
    if (!query) return true
    const detail = productDetail(language, product.id)
    const haystack = [
      categoryName(product),
      product.name,
      detail?.tagline,
      detail?.description,
      detail?.type,
      detail?.fit,
      ...(detail?.applications || []),
    ].filter(Boolean).join(' ').toLowerCase()
    return query.split(/\s+/).every((word) => haystack.includes(word))
  })

  const navigateTo = (id) => {
    if (!sectionIds.has(id) && id !== 'quote-list') return
    const targetSection = id === 'quote-list' ? 'products' : id
    if (id === 'products' || id === 'quote-list') setActiveCategory(null)
    setActiveSection(targetSection)
    setMenuOpen(false)
    if (window.location.pathname !== basePath || window.location.hash !== `#${id}`) {
      window.history.pushState({ mekabricksSection: id }, '', `${basePath}#${id}`)
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (menuOpen) requestAnimationFrame(() => menuButtonRef.current?.focus())
  }

  const openCategory = (id) => {
    if (!products.some((product) => product.id === id)) return
    trackEvent('category_open', { category: id })
    withTransition(() => setActiveCategory(id))
    setActiveSection('products')
    if (window.location.pathname !== basePath || window.location.hash !== `#products/${id}`) {
      window.history.pushState({ mekabricksSection: 'products', category: id }, '', `${basePath}#products/${id}`)
    }
    requestAnimationFrame(() => {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      categoryHeadingRef.current?.focus({ preventScroll: true })
    })
  }

  const closeCategory = () => {
    withTransition(() => setActiveCategory(null))
    if (window.location.pathname !== basePath || window.location.hash !== '#products') {
      window.history.pushState({ mekabricksSection: 'products' }, '', `${basePath}#products`)
    }
    requestAnimationFrame(() => document.getElementById('catalog-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const addToQuote = (product, variant = null, quantity = 1) => {
    const id = `${product.id}:${variant?.id || 'category'}`
    const safeQuantity = Math.max(1, Number(quantity) || 1)
    setBasket((current) => {
      const found = current.find((item) => item.id === id)
      return found
        ? current.map((item) => item.id === id ? { ...item, quantity: item.quantity + safeQuantity } : item)
        : [...current, { id, productId: product.id, variantIndex: variant ? product.items.indexOf(variant) : null, quantity: safeQuantity }]
    })
    trackEvent('add_to_quote', { category: product.id, quantity: safeQuantity })
  }

  const quoteLabel = (item) => {
    const product = products.find((entry) => entry.id === item.productId)
    if (!product || item.variantIndex === null) return product ? categoryName(product) : c('detailsToConfirm')
    const variant = product.items[item.variantIndex]
    if (!variant) return categoryName(product)
    return `${categoryName(product)} · ${itemLabel(product, variant, item.variantIndex)}`
  }

  const updateQuantity = (id, quantity) => {
    const safeQuantity = Number(quantity)
    if (!Number.isFinite(safeQuantity) || safeQuantity < 1) return
    setBasket((current) => current.map((item) => item.id === id ? { ...item, quantity: safeQuantity } : item))
  }

  const ensureQuoteReference = () => {
    if (quoteReference) return quoteReference
    const reference = createQuoteReference()
    setQuoteReference(reference)
    saveQuoteReference(reference)
    return reference
  }

  const buildQuoteMessage = () => {
    const reference = ensureQuoteReference()
    const lines = basket.map((item) => `• ${quoteLabel(item)} · ${c('quantity')}: ${item.quantity}`).join('\n')
    if (language === 'fr') {
      return `Référence du devis : ${reference}\n\nBonjour MEKABRICKS, merci de confirmer un devis pour :\n${lines}\n\nMerci de confirmer les dimensions, disponibilités et prix actuels.`
    }
    return `Quote reference: ${reference}\n\nHello MEKABRICKS, please confirm a quotation for:\n${lines}\n\nPlease confirm current dimensions, availability and prices.`
  }

  const sendBasket = () => {
    const message = buildQuoteMessage()
    trackEvent('whatsapp_click', { source: 'quote_list', items: basket.length })
    window.open(whatsappLink(message), '_blank', 'noopener,noreferrer')
  }

  const copyQuote = async () => {
    const copied = await copyText(buildQuoteMessage())
    setQuoteStatus(copied ? c('quoteCopied') : c('quoteCopyError'))
    trackEvent('quote_copy', { success: copied, items: basket.length })
  }

  const downloadQuote = () => {
    const reference = ensureQuoteReference()
    downloadTextFile(`mekabricks-quote-${reference}.txt`, buildQuoteMessage())
    setQuoteStatus(c('quoteDownloaded'))
    trackEvent('quote_download', { items: basket.length })
  }

  const clearBasket = () => {
    trackEvent('quote_clear', { items: basket.length })
    setBasket([])
    setQuoteStatus('')
  }

  const sendEstimate = () => {
    trackEvent('calculator_estimate', { blocks: estimatedBlocks, blockLength, blockHeight, mortarJoint })
    const text = language === 'fr'
      ? `Bonjour MEKABRICKS, merci de confirmer un devis pour ${estimatedBlocks} blocs. Mur : ${wallLength} m × ${wallHeight} m. Ouvertures : ${openings} m². Bloc : ${blockLength} × ${blockHeight} cm. Joint mortier : ${mortarJoint} mm. Marge de perte : ${waste} %. Surface nette : ${Math.max(0, netArea).toFixed(2)} m².`
      : `Hello MEKABRICKS, please confirm a quotation for ${estimatedBlocks} blocks. Wall: ${wallLength} m × ${wallHeight} m. Openings: ${openings} m². Block: ${blockLength} × ${blockHeight} cm. Mortar joint: ${mortarJoint} mm. Waste allowance: ${waste}%. Net area: ${Math.max(0, netArea).toFixed(2)} m².`
    trackEvent('whatsapp_click', { source: 'calculator' })
    window.open(whatsappLink(text), '_blank', 'noopener,noreferrer')
  }

  const sendContact = (event) => {
    event.preventDefault()
    const text = language === 'fr'
      ? `Bonjour MEKABRICKS, je m'appelle ${contactName}.\nLieu du projet : ${projectLocation}\nDemande : ${enquiry}`
      : `Hello MEKABRICKS, my name is ${contactName}.\nProject location: ${projectLocation}\nEnquiry: ${enquiry}`
    trackEvent('contact_submit')
    trackEvent('whatsapp_click', { source: 'contact_form' })
    window.open(whatsappLink(text), '_blank', 'noopener,noreferrer')
  }

  const sendFeedback = (event) => {
    event.preventDefault()
    if (feedbackRating < 1) {
      setFeedbackStatus(c('feedbackSelectRating'))
      return
    }
    const stars = '★'.repeat(feedbackRating) + '☆'.repeat(5 - feedbackRating)
    const nameLine = feedbackName.trim() || (language === 'fr' ? 'Non indiqué' : 'Not provided')
    const text = language === 'fr'
      ? `Bonjour MEKABRICKS, je souhaite partager un avis.\nNote : ${feedbackRating}/5 ${stars}\nNom : ${nameLine}\nAvis : ${feedbackMessage}`
      : `Hello MEKABRICKS, I would like to share feedback.\nRating: ${feedbackRating}/5 ${stars}\nName: ${nameLine}\nFeedback: ${feedbackMessage}`
    trackEvent('feedback_submit', { rating: feedbackRating })
    trackEvent('whatsapp_click', { source: 'feedback_form' })
    setFeedbackStatus(c('feedbackThanks'))
    setFeedbackSent(true)
    window.setTimeout(() => setFeedbackSent(false), 2200)
    window.open(whatsappLink(text), '_blank', 'noopener,noreferrer')
  }

  const toggleSaved = (id) => {
    const nowSaved = !savedCategories.includes(id)
    setSavedCategories((current) => nowSaved ? [...current, id] : current.filter((item) => item !== id))
    trackEvent('favourite_toggle', { category: id, saved: nowSaved })
  }

  const changeLanguage = (nextLanguage) => {
    if (nextLanguage === language) return
    withTransition(() => setLanguage(nextLanguage))
    trackEvent('language_change', { language: nextLanguage })
  }

  const toggleTheme = (event) => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    const rect = event?.currentTarget?.getBoundingClientRect()
    const x = rect ? rect.left + rect.width / 2 : (event?.clientX ?? window.innerWidth / 2)
    const y = rect ? rect.top + rect.height / 2 : (event?.clientY ?? window.innerHeight / 2)
    const maxX = Math.max(x, window.innerWidth - x)
    const maxY = Math.max(y, window.innerHeight - y)
    const radius = Math.hypot(maxX, maxY)
    const root = document.documentElement
    root.style.setProperty('--theme-x', `${x}px`)
    root.style.setProperty('--theme-y', `${y}px`)
    root.style.setProperty('--theme-r', `${radius}px`)
    root.dataset.themeFlow = 'switch'
    withTransition(() => setTheme(nextTheme))
    trackEvent('theme_toggle', { theme: nextTheme })
    window.setTimeout(() => { delete root.dataset.themeFlow }, 900)
  }

  const handleAnalyticsChoice = (value) => {
    setAnalyticsConsent(value)
    setAnalyticsConsentState(value)
    if (value === 'granted') {
      initAnalytics()
      trackEvent('analytics_consent_granted')
    }
  }

  const openAnalyticsPreferences = () => {
    setAnalyticsConsent(null)
    setAnalyticsConsentState(null)
  }

  const openLegal = (type) => {
    setLegalOpen(type)
    trackEvent('legal_open', { document: type })
  }

  const openLightbox = (index, trigger) => {
    lightboxTriggerRef.current = trigger
    setLightboxIndex(index)
    trackEvent('gallery_open', { category: visibleGallery[index]?.categoryId || 'all' })
  }
  const closeLightbox = () => {
    setLightboxIndex(null)
    requestAnimationFrame(() => lightboxTriggerRef.current?.focus())
  }
  const moveLightbox = (offset) => {
    setLightboxIndex((current) => current === null ? current : (current + offset + visibleGallery.length) % visibleGallery.length)
  }

  const galleryFilters = [
    { id: 'all', label: c('allImages') },
    ...products.map((product) => ({ id: product.id, label: categoryName(product) })),
  ]
  const confirmedAddress = business.address?.trim() || ''
  const mapSearchArea = confirmedAddress || 'Cameroon'
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapSearchArea)}`
  const activeProduct = products.find((item) => item.id === activeCategory) || null
  const activeDetail = activeProduct ? productDetail(language, activeProduct.id) : null
  const legalDocument = legalOpen ? legalCopy[language]?.[legalOpen] || legalCopy.en[legalOpen] : null
  const quoteCount = basket.reduce((total, item) => total + item.quantity, 0)

  const contactProgress = [contactName.trim(), projectLocation.trim(), enquiry.trim()].filter(Boolean).length
  const contactProgressPct = Math.round((contactProgress / 3) * 100)
  const feedbackProgress = [feedbackRating > 0, feedbackName.trim(), feedbackMessage.trim()].filter(Boolean).length
  const feedbackProgressPct = Math.round((feedbackProgress / 3) * 100)

  if (booting) return <PageSkeleton />

  return (
    <div className={`app-shell font-body text-ink antialiased${menuOpen ? ' mobile-menu-open' : ''}${footerVisible ? ' footer-is-visible' : ''}`} data-theme={theme}>
      <div className="scroll-progress" aria-hidden="true"><span ref={scrollProgressRef} /></div>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          const main = document.getElementById('main-content')
          main?.focus({ preventScroll: true })
          main?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }}
      >
        {c('skipToContent')}
      </a>

      <div className="topbar bg-[#191e20] text-[11px] font-semibold text-[#e9ebea]">
        <div className="site-wrap topbar-inner flex min-h-[35px] items-center justify-between gap-5">
          <span><MapPin size={14} aria-hidden="true" />{c('serviceArea')}</span>
          <span>{c('shortPromise')}</span>
          <a href={`tel:+${whatsappPhoneNumber}`}><Phone size={14} aria-hidden="true" />{phoneDisplay}</a>
        </div>
      </div>

      <header className="site-header sticky top-0 z-30 border-b border-line bg-paper">
        <div className="site-wrap header-inner flex min-h-[68px] items-center justify-between gap-4 md:min-h-[82px] md:gap-6">
          <a className="brand" href={`${basePath}#home`} onClick={(event) => { event.preventDefault(); navigateTo('home') }} aria-label="MEKABRICKS home">
            <img src={logo} alt="MEKABRICKS" width="106" height="68" />
            <span className="brand-wordmark"><span className="brand-wordmark-meka">MEKA</span><span className="brand-wordmark-bricks">BRICKS</span></span>
          </a>
          <nav className="desktop-nav hidden min-w-0 items-center justify-center gap-3 min-[981px]:flex xl:gap-5" aria-label={language === 'fr' ? 'Navigation principale' : 'Main navigation'}>
            {navigation.map(([id, key]) => <SectionLink key={id} id={id} label={c(key)} active={activeSection === id} onNavigate={navigateTo} />)}
          </nav>
          <div className="header-actions flex flex-none items-center gap-2">
            <a className="quote-nav toggle-style-badge" aria-label={`${c('quoteList')} (${quoteCount})`} href={`${basePath}#quote-list`} onClick={(event) => { event.preventDefault(); navigateTo('quote-list') }}>
              <ShoppingBasket size={17} aria-hidden="true" />
              {basket.length > 0 && <b>{quoteCount}</b>}
            </a>
            <LanguageSwitch language={language} setLanguage={changeLanguage} c={c} />
            <button className="theme-toggle toggle-style-icon" type="button" onClick={toggleTheme} aria-label={c('chooseTheme')} title={c('chooseTheme')}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button ref={menuButtonRef} className={`menu-toggle toggle-style-menu${menuOpen ? ' is-open' : ''}`} type="button" aria-label={menuOpen ? c('closeMenu') : c('openMenu')} aria-controls="mobile-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
              <span className="menu-toggle-bars" aria-hidden="true"><span /><span /></span>
            </button>
          </div>
        </div>
        <div className={`mobile-menu-layer${menuOpen ? ' is-open' : ''}`} aria-hidden={!menuOpen} onClick={(event) => { if (event.target === event.currentTarget) setMenuOpen(false) }}>
          <nav className="mobile-nav" id="mobile-navigation" aria-label={language === 'fr' ? 'Navigation mobile' : 'Mobile navigation'}>
            {navigation.map(([id, key]) => <SectionLink key={id} id={id} label={c(key)} active={activeSection === id} onNavigate={navigateTo} closeMenu />)}
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex="-1">
        <section className="hero-section" id="home" aria-labelledby="hero-title">
          <div className="hero-media" aria-hidden="true">
            {heroSlides.map((slide, index) => {
              const isCurrent = index === heroSlide
              const isRetiring = index === retiringHeroSlide && !isCurrent
              if (!isCurrent && !isRetiring) return null
              return <img key={slide.src} data-slide-index={index} className={`hero-slide${isCurrent ? ' is-active' : ''}${isRetiring ? ' is-retiring' : ''}`} src={slide.src} srcSet={slide.srcSet} sizes={slide.srcSet ? HERO_IMAGE_SIZES : undefined} alt="" loading="eager" fetchPriority={isCurrent && heroSlide === 0 ? 'high' : 'auto'} decoding="async" />
            })}
            <div className="hero-shade" />
          </div>
          <div className="site-wrap hero-layout">
            <div className="hero-copy">
              <p className="hero-eyebrow"><span />{c('heroEyebrow')}</p>
              <h1 id="hero-title" className="hero-title">
                <span className="hero-title-line">{c('heroLine1')}</span>
                <em className="hero-title-accent">{c('heroLine2')}</em>
              </h1>
              <p className="hero-lead"><TypedText text={c('heroBody')} /></p>
              <div className="hero-actions">
                <button className="button button-primary" type="button" onClick={() => navigateTo('products')}>{c('exploreProducts')} <ArrowRight size={17} /></button>
                <a className="button button-whatsapp" href={whatsappLink(language === 'fr' ? 'Bonjour MEKABRICKS, je souhaite demander un devis.' : 'Hello MEKABRICKS, I would like to request a quote.')} onClick={() => trackEvent('whatsapp_click', { source: 'hero' })} target="_blank" rel="noreferrer"><WhatsAppIcon size={17} />{c('whatsappQuote')}</a>
              </div>
              <div className="hero-proof"><span><Check size={15} />{c('heroProof1')}</span><span><Check size={15} />{c('heroProof2')}</span></div>
            </div>
            <div className="hero-caption"><span>01 / 0{heroSlides.length}</span><span>{c('imagesNote')}</span></div>
          </div>
          <div className="hero-controls" aria-label={language === 'fr' ? 'Contrôles du diaporama' : 'Slideshow controls'}>
            {heroSlides.map((slide, index) => <button key={slide.src} type="button" className={index === heroSlide ? 'slide-dot is-current' : 'slide-dot'} aria-label={`${c('slideLabel')} ${index + 1}`} aria-pressed={index === heroSlide} onClick={() => goToHeroSlide(index)} />)}
            <button className="slide-pause" type="button" onClick={() => setHeroPaused((paused) => !paused)} aria-label={heroPaused ? c('playSlides') : c('pauseSlides')} title={heroPaused ? c('playSlides') : c('pauseSlides')}>{heroPaused ? '▶' : 'Ⅱ'}</button>
          </div>
          <button className="hero-down" type="button" onClick={() => navigateTo('products')} aria-label={c('exploreProducts')}><ArrowDownRight size={20} /></button>
        </section>
        <DitherTransition />

        <section className="intro-section bg-surface py-11 sm:py-14 lg:py-[66px] lg:pb-[62px]" aria-labelledby="intro-title">
          <div className="site-wrap intro-grid grid grid-cols-1 items-end gap-4 md:grid-cols-2 md:gap-16">
            <Reveal from="left"><p className="eyebrow">{c('introKicker')}</p><h2 id="intro-title" className="max-w-[680px] font-display text-[clamp(38px,4.2vw,54px)] font-semibold leading-[.98] tracking-[-.01em] text-ink">{c('introTitle')}</h2></Reveal>
            <Reveal from="right" delay={0.08}><p>{c('introBody')}</p><button className="text-action" type="button" onClick={() => navigateTo('about')}>{c('aboutLink')} <ArrowRight size={16} /></button></Reveal>
          </div>
        </section>

        <section className="about-section bg-surface py-14 lg:py-[82px]" id="about" aria-labelledby="about-title">
          <div className="site-wrap about-layout grid grid-cols-1 items-center gap-6 md:grid-cols-2 md:gap-14">
            <Reveal from="left" className="about-photo"><ImageWithFallback src={photos.about} imageData={photos.aboutData} sizes="(max-width: 720px) 92vw, 46vw" alt={language === 'fr' ? 'Blocs de béton MEKABRICKS' : 'MEKABRICKS concrete building blocks'} /><span>{c('imagesNote')}</span></Reveal>
            <Reveal from="right" delay={0.08} className="about-copy min-w-0"><p className="eyebrow">{c('aboutKicker')}</p><h2 id="about-title" className="font-display text-[clamp(40px,4.5vw,56px)] font-semibold leading-[.98] tracking-[-.01em] text-ink">{c('aboutTitle')}</h2><p>{c('aboutBody')}</p>
              <div className="process-list grid gap-3">
                <ProcessStep icon={<Blocks size={19} />} title={c('stepChoose')} detail={c('stepChooseBody')} />
                <ProcessStep icon={<ShieldCheck size={19} />} title={c('stepQuote')} detail={c('stepQuoteBody')} />
                <ProcessStep icon={<Truck size={19} />} title={c('stepDelivery')} detail={c('stepDeliveryBody')} />
              </div>
            </Reveal>
          </div>
        </section>
        <DitherTransition flip />

        <section className="catalog-section bg-surface-2 py-14 lg:py-[82px] lg:pb-[90px]" id="products" aria-labelledby="catalog-title">
          <div className="site-wrap">
            {!activeCategory ? <>
              <SectionHeading kicker={c('rangeKicker')} title={c('rangeTitle')} description={c('rangeBody')} headingId="catalog-title" />

              <div className="catalog-toolbar sticky top-16 z-[8] mb-5 flex flex-wrap items-center justify-between gap-2.5 bg-paper/90 py-2.5 backdrop-blur-md md:top-[76px]">
                <label className="catalog-search">
                  <Search aria-hidden="true" size={17} />
                  <span className="sr-only">{c('searchLabel')}</span>
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder={c('searchPlaceholder')}
                  />
                </label>
                <div className="catalog-toolbar-actions flex flex-wrap gap-2">
                  <button
                    aria-pressed={savedOnly}
                    className={`filter-chip catalog-tool-button${savedOnly ? ' is-selected' : ''}`}
                    onClick={() => { setSavedOnly((value) => !value); trackEvent('catalogue_filter', { filter: 'saved' }) }}
                    type="button"
                  >
                    <Bookmark aria-hidden="true" size={14} />
                    {c('savedOnly')}{savedCategories.length ? ` (${savedCategories.length})` : ''}
                  </button>
                  <button
                    aria-expanded={compareOpen}
                    aria-controls="block-comparison"
                    className={`filter-chip catalog-tool-button${compareOpen ? ' is-selected' : ''}`}
                    onClick={() => { setCompareOpen((value) => !value); trackEvent('compare_toggle', { open: !compareOpen }) }}
                    type="button"
                  >
                    <Scale aria-hidden="true" size={14} />
                    {compareOpen ? c('compareHide') : c('compareToggle')}
                  </button>
                </div>
              </div>

              {compareOpen && <section className="compare-panel" id="block-comparison" aria-labelledby="compare-title">
                <div className="compare-heading">
                  <h3 id="compare-title">{c('compareToggle')}</h3>
                  <p>{c('compareIntro')}</p>
                </div>
                <div className="compare-scroll">
                  <table className="compare-table">
                    <thead>
                      <tr>
                        <th scope="col">{c('compareType')}</th>
                        <th scope="col">{c('compareBestFor')}</th>
                        <th scope="col">{c('comparePlacement')}</th>
                        <th scope="col">{c('compareConfirm')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COMPARE_IDS.map((id) => {
                        const detail = productDetail(language, id)
                        return <tr key={id}>
                          <th scope="row">{c(categoryKeys[id])}</th>
                          <td>{detail?.fit}</td>
                          <td>{detail?.placement}</td>
                          <td>{detail?.confirmNote}</td>
                        </tr>
                      })}
                    </tbody>
                  </table>
                </div>
              </section>}

              {filteredProducts.length ? <div className="category-grid grid grid-cols-1 gap-3.5 min-[421px]:grid-cols-2 lg:grid-cols-3 lg:gap-4">
                {filteredProducts.map((product) => <CategoryCard
                  key={product.id}
                  product={product}
                  index={products.findIndex((item) => item.id === product.id)}
                  name={categoryName(product)}
                  c={c}
                  saved={savedCategories.includes(product.id)}
                  onToggleSaved={() => toggleSaved(product.id)}
                  onBrowse={() => openCategory(product.id)}
                />)}
              </div> : <div className="empty-state catalog-empty">
                <Search size={22} />
                <p>{c('noSearchResults')}</p>
                <button className="clear-quote" onClick={() => { setSearchTerm(''); setSavedOnly(false) }} type="button">{c('clearSearch')}</button>
              </div>}

              <p className="catalog-note"><CircleHelp size={17} />{c('stockNotice')}</p>
            </> : <CategoryDetail
              product={activeProduct}
              detail={activeDetail}
              name={activeProduct ? categoryName(activeProduct) : ''}
              c={c}
              language={language}
              headingRef={categoryHeadingRef}
              onBack={closeCategory}
              onAdd={addToQuote}
              quoteCount={quoteCount}
            />}

            <section className={`quote-panel grid grid-cols-1 gap-3.5 rounded-[10px] border border-line bg-surface p-4 shadow-soft lg:grid-cols-[minmax(200px,.8fr)_minmax(220px,1.25fr)_auto] lg:items-center lg:gap-[23px] lg:p-6${basket.length ? '' : ' is-empty'}`} id="quote-list" aria-labelledby="quote-title">
              <div className="quote-heading">
                <p className="eyebrow">{c('quoteKicker')}</p>
                <h3 id="quote-title">{basket.length ? `${quoteCount} ${c('quoteItems')}` : c('quoteEmpty')}</h3>
                {basket.length > 0 && quoteReference && <p className="quote-reference"><span>{c('quoteReference')}</span><strong>{quoteReference}</strong></p>}
                <p>{basket.length ? c('quoteSavedLocally') : c('quoteEmptyBody')}</p>
              </div>
              {basket.length > 0 && <div className="quote-lines">{basket.map((item) => <div className="quote-line" key={item.id}>
                <span>{quoteLabel(item)}</span>
                <label><span className="sr-only">{c('quantity')} · {quoteLabel(item)}</span><input type="number" min="1" step="1" value={item.quantity} onChange={(event) => updateQuantity(item.id, event.target.value)} /></label>
                <button type="button" className="remove-line" onClick={() => setBasket((current) => current.filter((line) => line.id !== item.id))}>{c('removeItem')}</button>
              </div>)}</div>}
              <div className="quote-action-groups">
                <div className="quote-actions" aria-label={c('quoteActionsLabel')}>
                  <button className="button button-primary" type="button" disabled={!basket.length} onClick={sendBasket}><WhatsAppIcon size={17} />{c('sendList')}</button>
                  {basket.length > 0 && <>
                    <button className="button button-secondary" type="button" onClick={copyQuote}><Copy aria-hidden="true" size={15} />{c('copyQuote')}</button>
                    <button className="button button-secondary" type="button" onClick={downloadQuote}><Download aria-hidden="true" size={15} />{c('downloadQuote')}</button>
                    <button className="clear-quote" type="button" onClick={clearBasket}>{c('clearList')}</button>
                  </>}
                </div>
                {quoteStatus && <p className="quote-status" role="status" aria-live="polite">{quoteStatus}</p>}
                {basket.length > 0 && <p className="quote-call-fallback">{c('preferToTalk')} <a href={`tel:+${whatsappPhoneNumber}`}><Phone aria-hidden="true" size={14} />{c('callNow')} {phoneDisplay}</a></p>}
              </div>
            </section>
          </div>
        </section>

        <section className="gallery-section bg-surface-2 py-14 lg:py-[84px] lg:pb-[90px]" id="gallery" aria-labelledby="gallery-title">
          <div className="site-wrap">
            <SectionHeading kicker={c('galleryKicker')} title={c('galleryTitle')} description={c('galleryBody')} headingId="gallery-title" />
            <div className="gallery-filters mb-5 flex gap-2 overflow-x-auto pb-2" role="group" aria-label={language === 'fr' ? 'Filtrer les images' : 'Filter images'}>
              {galleryFilters.map((filter) => <button key={filter.id} type="button" className={galleryFilter === filter.id ? 'filter-chip is-selected' : 'filter-chip'} aria-pressed={galleryFilter === filter.id} onClick={() => { setGalleryFilter(filter.id); setGalleryLimit(24); setLightboxIndex(null) }}>{filter.label}</button>)}
            </div>
            {visibleGallery.length ? <>
            <div className="gallery-grid grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 md:gap-3">
              {visibleGallery.slice(0, galleryLimit).map((image, index) => {
                const product = products.find((entry) => entry.id === image.categoryId)
                const variant = product?.items?.[image.itemIndex] || null
                return <button
                  className="gallery-tile group relative aspect-square min-w-0 overflow-hidden rounded-[10px] border-0 bg-surface-3 p-0 text-left"
                  key={image.id}
                  type="button"
                  onClick={() => {
                    if (product) {
                      addToQuote(product, variant, 1)
                      openCategory(product.id)
                    }
                  }}
                  aria-label={`${c('addOption')}: ${image.caption}`}
                >
                  <ImageWithFallback src={image.src} imageData={image.imageData} sizes="(max-width: 640px) 46vw, (max-width: 900px) 30vw, 260px" alt={`${image.category} · ${c('imagesNote')}`} />
                  <span className="gallery-caption">
                    <strong>{image.category}</strong>
                    <span className="gallery-caption-action">{c('addOption')}</span>
                  </span>
                </button>
              })}
            </div>
            {visibleGallery.length > galleryLimit && <div className="mt-5 flex justify-center"><button type="button" className="button button-secondary" onClick={() => setGalleryLimit((n) => n + 24)}>{language === 'fr' ? 'Voir plus' : 'Show more'}</button></div>}
            </> : <div className="empty-state"><ImageOff size={22} /><p>{c('noReferencePhotos')}</p></div>}
          </div>
        </section>


        <section className="calculator-section bg-paper py-14 lg:py-[86px] lg:pb-[91px]" id="calculator" aria-labelledby="calculator-title">
          <div className="site-wrap">
            <SectionHeading kicker={c('calculatorKicker')} title={c('calculatorTitle')} description={c('calculatorBody')} headingId="calculator-title" />
            <div className="calculator-layout grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[minmax(0,1.12fr)_minmax(300px,.88fr)] lg:gap-[18px]">
              <Reveal from="left"><form className="calculator-form rounded-[10px] border border-line bg-surface p-4 sm:p-6 lg:p-[27px]" onSubmit={(event) => { event.preventDefault(); if (!estimateInvalid) sendEstimate() }}>
                <div className="calc-form-heading"><Ruler size={19} /><h3>{language === 'fr' ? 'Dimensions du mur' : 'Wall measurements'}</h3></div>
                <div className="calc-fields grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                  <NumberField label={c('wallLength')} value={wallLength} setValue={setWallLength} unit="m" min="0.1" step="0.1" />
                  <NumberField label={c('wallHeight')} value={wallHeight} setValue={setWallHeight} unit="m" min="0.1" step="0.1" />
                  <NumberField label={c('openings')} value={openings} setValue={setOpenings} unit={c('squareMetres')} min="0" step="0.1" />
                  <NumberField label={language === 'fr' ? 'Longueur du bloc' : 'Block length'} value={blockLength} setValue={setBlockLength} unit="cm" min="1" step="0.1" />
                  <NumberField label={language === 'fr' ? 'Hauteur du bloc' : 'Block height'} value={blockHeight} setValue={setBlockHeight} unit="cm" min="1" step="0.1" />
                  <NumberField label={language === 'fr' ? 'Joint de mortier' : 'Mortar joint'} value={mortarJoint} setValue={setMortarJoint} unit="mm" min="0" step="1" />
                  <NumberField label={c('waste')} value={waste} setValue={setWaste} unit="%" min="0" step="1" />
                </div>
                <div className="calc-breakdown" aria-label={c('calculatorBreakdown')}>
                  <div><span>{c('grossArea')}</span><b>{wallArea.toFixed(2)} {c('squareMetres')}</b></div>
                  <div><span>{c('lessOpenings')}</span><b>{openingArea.toFixed(2)} {c('squareMetres')}</b></div>
                  <div><span>{c('netArea')}</span><b>{Math.max(0, netArea).toFixed(2)} {c('squareMetres')}</b></div>
                  <div><span>{c('coveragePerBlock')}</span><b>{blockFaceArea > 0 ? blockFaceArea.toFixed(4) : '0.0000'} {c('squareMetres')}</b></div>
                  <div><span>{language === 'fr' ? 'Blocs par m²' : 'Blocks per m²'}</span><b>{blocksPerSqm > 0 ? blocksPerSqm.toFixed(2) : '0.00'}</b></div>
                  <div><span>{c('blocksBeforeWaste')}</span><b>{blocksBeforeWaste}</b></div>
                  <div><span>{language === 'fr' ? 'Marge perte' : 'Waste allowance'}</span><b>{wasteBlocks}</b></div>
                </div>
                <p className={estimateInvalid ? 'form-help is-error' : 'form-help'}><CircleHelp size={16} />{estimateInvalid ? c('invalidMeasurements') : (language === 'fr' ? `Formule : ((longueur + joint) × (hauteur + joint)) = surface par bloc. Blocs = surface nette / surface par bloc, plus marge de perte. Confirmez avec l'équipe MEKABRICKS.` : `Formula: ((block length + joint) × (block height + joint)) = area per block. Blocks = net area / area per block, plus waste allowance. Confirm with the MEKABRICKS team.`)}</p>
              </form></Reveal>
              <Reveal from="right" delay={0.08}><div className="estimate-panel flex min-h-[300px] flex-col items-start rounded-[10px] bg-dark p-5 text-white sm:p-6 lg:min-h-0 lg:p-[29px]" aria-live="polite">
                <p className="eyebrow">{c('estimateLabel')}</p>
                <div className="estimate-number" aria-live="polite" aria-atomic="true"><span aria-hidden="true">{rollingEstimate.toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US')}</span><span className="sr-only">{estimatedBlocks.toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US')}</span></div>
                <strong>{c('blocks')}</strong>
                <div className="estimate-divider" />
                <div className="estimate-row"><span>{c('netArea')}</span><b>{Math.max(0, netArea).toFixed(2)} {c('squareMetres')}</b></div>
                <div className="estimate-row"><span>{c('waste')}</span><b>{waste}%</b></div>
                <button className="button button-whatsapp" type="button" disabled={estimateInvalid} onClick={sendEstimate}><WhatsAppIcon size={17} />{c('requestEstimate')}</button>
              </div></Reveal>
            </div>
          </div>
        </section>

        <section className="faq-section bg-surface py-14 lg:py-[78px]" id="faq" aria-labelledby="faq-title">
          <div className="site-wrap"><SectionHeading kicker={c('faqKicker')} title={c('faqTitle')} description={c('faqBody')} headingId="faq-title" />
            <div className="faq-grid grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-3">{FAQ_NUMBERS.map((number) => <details className="faq-card rounded-[9px] border border-line bg-paper transition hover:shadow-soft" key={number}><summary className="flex min-h-[58px] cursor-pointer list-none items-center justify-between gap-3.5 px-4 py-3.5 text-xs font-bold text-ink sm:min-h-[62px] sm:px-[17px] sm:text-[13px]">{c(`faqQuestion${number}`)}<Plus size={18} /></summary><p className="m-0 px-[17px] pb-[17px] text-xs leading-[1.7] text-muted">{c(`faqAnswer${number}`)}</p></details>)}</div>
          </div>
        </section>

        <section className="feedback-section bg-paper py-14 sm:py-16 lg:py-20" id="feedback" aria-labelledby="feedback-title">
          <div className="site-wrap feedback-layout grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,.9fr)_minmax(340px,1.1fr)] lg:gap-14">
            <Reveal from="left" className="feedback-intro">
              <p className="eyebrow">{c('feedbackKicker')}</p>
              <h2 id="feedback-title" className="font-display text-4xl font-semibold leading-[.96] tracking-[.01em] text-ink sm:text-5xl">{c('feedbackTitle')}</h2>
              <p className="mt-3.5 max-w-[470px] text-[13px] leading-[1.75] text-muted">{c('feedbackBody')}</p>
              <div className="feedback-score mt-6 inline-flex max-w-full flex-wrap items-center gap-3.5 rounded-xl border border-line bg-surface px-4 py-3.5 shadow-soft" aria-hidden="true">
                <span className="feedback-score-number font-display text-4xl font-bold leading-none text-ink">5.0</span>
                <div className="feedback-score-stars flex gap-1 text-[#f59a1a]">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={18} fill="currentColor" />)}</div>
              </div>
            </Reveal>
            <Reveal from="right" delay={0.08}><form className="feedback-form grid gap-4 rounded-2xl border border-line bg-surface p-4 shadow-soft sm:p-6" onSubmit={sendFeedback}>
              <div className="form-progress grid gap-2 rounded-lg border border-line bg-paper px-3.5 py-3" aria-label={language === 'fr' ? 'Progression du formulaire' : 'Form progress'}>
                <div className="form-progress-head flex items-center justify-between gap-2.5 text-[10px] font-bold uppercase tracking-[.03em] text-muted"><span>{language === 'fr' ? 'Progression' : 'Progress'}</span><strong className="text-[11px] text-ink">{feedbackProgressPct}%</strong></div>
                <div className="form-progress-track h-[7px] overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={feedbackProgressPct}><span style={{ width: `${feedbackProgressPct}%` }} /></div>
              </div>
              <fieldset className="feedback-rating-field m-0 min-w-0 border-0 p-0">
                <legend className="mb-2.5 text-[10px] font-bold uppercase tracking-[.04em] text-ink">{c('feedbackRatingLabel')}</legend>
                <div className="feedback-stars flex flex-wrap gap-1" role="radiogroup" aria-label={c('feedbackRatingLabel')} onMouseLeave={() => setFeedbackHover(0)}>
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = value <= (feedbackHover || feedbackRating)
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={feedbackRating === value}
                        aria-label={`${value} ${value === 1 ? c('feedbackStar') : c('feedbackStars')}`}
                        className={`feedback-star${active ? ' is-active' : ''}`}
                        onMouseEnter={() => setFeedbackHover(value)}
                        onFocus={() => setFeedbackHover(value)}
                        onBlur={() => setFeedbackHover(0)}
                        onClick={() => { setFeedbackRating((current) => (current === value ? 0 : value)); setFeedbackHover(0); setFeedbackStatus('') }}
                      >
                        <Star size={30} fill={active ? 'currentColor' : 'none'} />
                      </button>
                    )
                  })}
                </div>
                <p className="feedback-rating-hint mt-2 min-h-4 text-[11px] leading-snug text-muted">{feedbackRating > 0 ? `${feedbackRating}/5` : c('feedbackRatingHint')}</p>
              </fieldset>
              <label className="form-field flex min-w-0 flex-col gap-[7px] text-[11px] font-semibold text-ink"><span>{c('feedbackNameLabel')}</span><input className="min-h-[46px] w-full rounded-md border border-line bg-paper px-3 text-xs text-ink outline-none transition focus:border-action focus:ring-2 focus:ring-action/20" autoComplete="name" value={feedbackName} onChange={(event) => { setFeedbackName(event.target.value); setFeedbackStatus('') }} placeholder={c('feedbackNamePlaceholder')} /><small className="field-hint">{feedbackName.trim() ? (language === 'fr' ? 'Nom ajouté.' : 'Name added.') : (language === 'fr' ? 'Optionnel.' : 'Optional.')}</small></label>
              <label className="form-field flex min-w-0 flex-col gap-[7px] text-[11px] font-semibold text-ink"><span>{c('feedbackMessageLabel')}</span><textarea className="min-h-28 w-full resize-y rounded-md border border-line bg-paper px-3 py-3 text-xs text-ink outline-none transition focus:border-action focus:ring-2 focus:ring-action/20" required rows="4" value={feedbackMessage} onChange={(event) => { setFeedbackMessage(event.target.value); setFeedbackStatus('') }} placeholder={c('feedbackMessagePlaceholder')} /><small className="field-hint">{feedbackMessage.trim() ? `${feedbackMessage.trim().length} ${language === 'fr' ? 'caractères' : 'characters'}` : (language === 'fr' ? 'Écrivez votre avis.' : 'Write your feedback.')}</small></label>
              {feedbackStatus && <p className={`feedback-status col-auto text-[11px] leading-normal ${feedbackSent ? 'is-success font-semibold text-green' : 'text-action dark:text-[#ff9a5b]'}`} role="status" aria-live="polite">{feedbackStatus}</p>}
              <button className={`button button-primary justify-self-start${feedbackSent ? ' is-success' : ''}`} type="submit">{feedbackSent ? <Check size={18} /> : <WhatsAppIcon size={18} />}{feedbackSent ? (language === 'fr' ? 'Envoyé' : 'Sent') : c('feedbackSend')}</button>
            </form></Reveal>
          </div>
        </section>
        <DitherTransition />

        <section className="contact-section bg-surface-2 py-14 lg:py-[81px] lg:pb-[87px]" id="contact" aria-labelledby="contact-title">
          <div className="site-wrap contact-layout grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,.9fr)_minmax(360px,1.1fr)] lg:gap-[60px]">
            <Reveal from="left" className="contact-intro min-w-0">
              <p className="eyebrow">{c('contactKicker')}</p>
              <h2 id="contact-title">{c('contactTitle')}</h2>
              <p>{c('contactBody')}</p>
              <ul className="contact-trust">
                <li><Factory aria-hidden="true" size={17} />{c('trustPoint1')}</li>
                <li><ShieldCheck aria-hidden="true" size={17} />{c('trustPoint2')}</li>
                <li><Truck aria-hidden="true" size={17} />{c('trustPoint3')}</li>
              </ul>
              <div className="contact-direct">
                <a className="phone-link" href={`tel:+${whatsappPhoneNumber}`}><Phone size={18} />{phoneDisplay}</a>
                <a className="email-link" href={`mailto:${business.email}`}><Mail size={18} />{business.email}</a>
              </div>
              <p className="service-area"><MapPin size={16} />{c('serviceArea')}</p>
            </Reveal>
            <Reveal from="right" delay={0.08}><form className="contact-form grid gap-4 rounded-2xl border border-line bg-surface p-4 shadow-soft sm:p-6" onSubmit={(event) => { setContactSent(true); setContactStatus(language === 'fr' ? 'Message prêt dans WhatsApp.' : 'Message ready in WhatsApp.'); sendContact(event); window.setTimeout(() => setContactSent(false), 2200) }}>
              <div className="form-progress" aria-label={language === 'fr' ? 'Progression du formulaire' : 'Form progress'}>
                <div className="form-progress-head"><span>{language === 'fr' ? 'Progression' : 'Progress'}</span><strong>{contactProgressPct}%</strong></div>
                <div className="form-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={contactProgressPct}><span style={{ width: `${contactProgressPct}%` }} /></div>
              </div>
              <label className="form-field"><span>{c('name')}</span><input required autoComplete="name" value={contactName} onChange={(event) => { setContactName(event.target.value); setContactStatus('') }} placeholder={c('namePlaceholder')} /><small className="field-hint">{contactName.trim() ? (language === 'fr' ? 'Nom ajouté.' : 'Name added.') : (language === 'fr' ? 'Tapez votre nom.' : 'Type your name.')}</small></label>
              <label className="form-field"><span>{c('projectLocation')}</span><input required autoComplete="address-level2" value={projectLocation} onChange={(event) => { setProjectLocation(event.target.value); setContactStatus('') }} placeholder={c('placePlaceholder')} /><small className="field-hint">{projectLocation.trim() ? (language === 'fr' ? 'Lieu ajouté.' : 'Location added.') : (language === 'fr' ? 'Indiquez le lieu du projet.' : 'Add the project location.')}</small></label>
              <label className="form-field"><span>{c('enquiry')}</span><textarea required rows="4" value={enquiry} onChange={(event) => { setEnquiry(event.target.value); setContactStatus('') }} placeholder={c('enquiryPlaceholder')} /><small className="field-hint">{enquiry.trim() ? `${enquiry.trim().length} ${language === 'fr' ? 'caractères' : 'characters'}` : (language === 'fr' ? 'Décrivez votre besoin.' : 'Describe what you need.')}</small></label>
              {contactStatus && <p className="form-status is-success" role="status" aria-live="polite">{contactStatus}</p>}
              <DeliveryButton className={`button-primary${contactSent ? ' is-success' : ''}`} type="submit">{contactSent ? <Check size={18} /> : <WhatsAppIcon size={18} />}{contactSent ? (language === 'fr' ? 'Envoyé' : 'Sent') : c('continueWhatsApp')}</DeliveryButton>
            </form></Reveal>
          </div>
        </section>
      </main>

      <section className="footer-quote-band border-t-[3px] border-orange bg-[#252b2e] py-6 text-[#f4f5f3] sm:py-[30px]" aria-labelledby="footer-quote-title">
        <div className="site-wrap footer-quote-inner grid grid-cols-1 gap-[18px] md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-[30px]">
          <Reveal from="left"><p className="footer-quote-kicker">{c('requestQuote')}</p><h2 id="footer-quote-title">{c('footerQuoteTitle')}</h2><p>{c('footerQuoteBody')}</p></Reveal>
          <Reveal from="right" delay={0.08} className="footer-quote-actions"><a className="footer-cta-primary" href={whatsappLink(c('footerQuoteMessage'))} onClick={() => trackEvent('whatsapp_click', { source: 'footer_band' })} target="_blank" rel="noreferrer"><WhatsAppIcon size={18} />{c('footerQuoteButton')}</a><a className="footer-cta-secondary" href={'tel:+' + whatsappPhoneNumber}><Phone size={18} />{c('footerCallButton')}</a></Reveal>
        </div>
      </section>

      <footer className="site-footer bg-[#171c1e] pt-8 text-[#e5e9e8] sm:pt-10" ref={footerRef}>
        <div className="site-wrap footer-main">
          <div className="footer-brand">
            <a className="footer-logo-link" href={`${basePath}#home`} aria-label="MEKABRICKS home" onClick={(event) => { event.preventDefault(); navigateTo('home') }}>
              <img src={logo} alt="" width="120" height="88" loading="lazy" decoding="async" />
              <span className="brand-wordmark brand-wordmark-footer"><span className="brand-wordmark-meka">MEKA</span><span className="brand-wordmark-bricks">BRICKS</span></span>
            </a>
            <p>{c('footerDescription')}</p>
            <div className="footer-follow">
              <p className="footer-follow-label">{c('followUs')}</p>
              <div className="footer-socials" aria-label={c('socialLinks')}>
                <a className="footer-social-link" href={business.tiktok || 'https://www.tiktok.com/'} target="_blank" rel="noreferrer" aria-label="TikTok" title="TikTok"><TikTokIcon size={18} /></a>
                <a className="footer-social-link" href={whatsappLink(language === 'fr' ? 'Bonjour MEKABRICKS.' : 'Hello MEKABRICKS.')} target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp" onClick={() => trackEvent('whatsapp_click', { source: 'footer_social' })}><WhatsAppIcon size={18} /></a>
                <a className="footer-social-link" href={business.instagram || 'https://www.instagram.com/'} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><InstagramIcon size={18} /></a>
              </div>
            </div>
          </div>

          <nav className="footer-nav" aria-label={c('explore')}><h3>{c('footerQuickLinks')}</h3>
            {navigation.map(([id, key]) => <a key={id} href={`${basePath}#${id}`} onClick={(event) => { event.preventDefault(); navigateTo(id) }}>{c(key)}</a>)}
          </nav>

          <nav className="footer-products" aria-label={c('footerProducts')}><h3>{c('footerProducts')}</h3>
            {[
              ['foundation', 'categoryFoundation'], ['building', 'categoryBuilding'], ['floor-decking', 'footerFloorBlocks'], ['floor-decking', 'footerDeckingBlocks'], ['paving', 'categoryPaving'], ['cement', 'categoryCement'],
            ].map(([id, key]) => <a key={key} href={`${basePath}#products/${id}`} onClick={(event) => { event.preventDefault(); openCategory(id) }}>{c(key)}</a>)}
          </nav>

          <div className="footer-contact"><h3>{c('footerContactLocation')}</h3>
            <a href={'tel:+' + whatsappPhoneNumber}><Phone size={17} />{phoneDisplay}</a>
            <a href={`mailto:${business.email}`}><Mail size={17} />{business.email}</a>
            <a href={whatsappLink(language === 'fr' ? 'Bonjour MEKABRICKS.' : 'Hello MEKABRICKS.')} onClick={() => trackEvent('whatsapp_click', { source: 'footer_contact' })} target="_blank" rel="noreferrer"><WhatsAppIcon size={17} />WhatsApp</a>
            <span><MapPin size={17} />{c('footerYaounde')}</span>
            <span className="footer-serving"><MapPin size={17} />{c('footerServingDouala')}</span>
            <a href={googleMapsUrl} target="_blank" rel="noreferrer"><MapPin size={17} />{c('footerDirections')}</a>
          </div>
        </div>
        <div className="site-wrap footer-bottom flex min-h-[55px] flex-col items-start justify-between gap-2.5 border-t border-white/15 py-2.5 text-[11px] text-[#bec5c5] sm:flex-row sm:items-center">
          <span>&copy; {new Date().getFullYear()} MEKABRICKS. {c('footerRights')}</span>
          <div className="footer-legal">
            <button type="button" onClick={() => openLegal('privacy')}>{c('privacyPolicy')}</button>
            <button type="button" onClick={() => openLegal('terms')}>{c('termsOfUse')}</button>
            {analyticsConfigured && <button type="button" onClick={openAnalyticsPreferences}>{c('analyticsSettings')}</button>}
          </div>
          <button className="footer-back-top" type="button" onClick={() => navigateTo('home')}>{c('footerBackTop')}<ArrowUp size={16} /></button>
        </div>
      </footer>

      {currentLightboxImage && <div className="lightbox-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeLightbox() }}>
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={currentLightboxImage.caption} tabIndex="-1" ref={lightboxRef} onTouchStart={(event) => { touchStartX.current = event.changedTouches[0].clientX; touchStartY.current = event.changedTouches[0].clientY; touchStartAt.current = performance.now() }} onTouchEnd={(event) => {
          if (touchStartX.current === null) return
          const delta = event.changedTouches[0].clientX - touchStartX.current
          const verticalDelta = event.changedTouches[0].clientY - touchStartY.current
          const velocity = Math.abs(delta) / Math.max(1, performance.now() - touchStartAt.current)
          if (Math.abs(delta) > 35 && Math.abs(delta) > Math.abs(verticalDelta) * 1.2 && velocity > 0.12) moveLightbox(delta > 0 ? -1 : 1)
          touchStartX.current = null
          touchStartY.current = null
        }}>
          <button className="lightbox-close" type="button" onClick={closeLightbox} aria-label={c('closeViewer')}><X size={22} /></button>
          <button className="lightbox-arrow lightbox-previous" type="button" onClick={() => moveLightbox(-1)} aria-label={c('previousImage')}><ChevronLeft size={25} /></button>
          <ImageWithFallback src={currentLightboxImage.src} imageData={currentLightboxImage.imageData} sizes="(max-width: 1200px) 92vw, 1100px" loading="eager" alt={`${currentLightboxImage.caption} · ${c('imagesNote')}`} />
          <button className="lightbox-arrow lightbox-next" type="button" onClick={() => moveLightbox(1)} aria-label={c('nextImage')}><ChevronRight size={25} /></button>
          <div className="lightbox-caption"><strong>{currentLightboxImage.caption}</strong><span>{lightboxIndex + 1} / {visibleGallery.length} · {c('imagesNote')}</span></div>
        </div>
      </div>}

      {legalDocument && <dialog
        className="legal-dialog"
        ref={legalDialogRef}
        aria-labelledby="legal-dialog-title"
        onClose={() => setLegalOpen(null)}
        onClick={(event) => { if (event.target === event.currentTarget) setLegalOpen(null) }}
      >
        <div className="legal-dialog-inner">
          <div className="legal-dialog-head">
            <div><p className="eyebrow">MEKABRICKS</p><h2 id="legal-dialog-title">{legalDocument.title}</h2><p>{legalDocument.updated}</p></div>
            <button className="legal-dialog-close" type="button" onClick={() => setLegalOpen(null)} aria-label={c('closeDialog')}><X size={20} /></button>
          </div>
          <div className="legal-dialog-body">
            {legalDocument.sections.map((section) => <section key={section.heading}><h3>{section.heading}</h3>{section.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
          </div>
        </div>
      </dialog>}

      {analyticsConfigured && analyticsConsent === null && <div className="analytics-banner" role="region" aria-label={c('analyticsSettings')}>
        <div><strong>{c('analyticsTitle')}</strong><p>{c('analyticsBody')}</p></div>
        <div className="analytics-actions">
          <button className="button button-primary" type="button" onClick={() => handleAnalyticsChoice('granted')}>{c('analyticsAccept')}</button>
          <button className="button button-secondary" type="button" onClick={() => handleAnalyticsChoice('denied')}>{c('analyticsDecline')}</button>
        </div>
      </div>}

      <div className="mobile-contact-bar"><a className="mobile-call" href={`tel:+${whatsappPhoneNumber}`}><Phone size={17} />{c('phone')}</a><a className="mobile-whatsapp" href={whatsappLink(language === 'fr' ? 'Bonjour MEKABRICKS, je souhaite demander un devis.' : 'Hello MEKABRICKS, I would like to request a quote.')} onClick={() => trackEvent('whatsapp_click', { source: 'mobile_bar' })} target="_blank" rel="noreferrer"><WhatsAppIcon size={18} />{c('whatsappQuote')}</a></div>
    </div>
  )
}

function PageSkeleton({ onDone }) {
  const text = 'MEKABRICKS'
  const [count, setCount] = useState(0)
  const [phase, setPhase] = useState('typing')

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const t = window.setTimeout(() => onDone?.(), 300)
      return () => window.clearTimeout(t)
    }
    if (phase === 'typing') {
      if (count < text.length) {
        const t = window.setTimeout(() => setCount((c) => c + 1), 110)
        return () => window.clearTimeout(t)
      }
      const t = window.setTimeout(() => setPhase('hold'), 150)
      return () => window.clearTimeout(t)
    }
    if (phase === 'hold') {
      const t = window.setTimeout(() => setPhase('scatter'), 2000)
      return () => window.clearTimeout(t)
    }
    if (phase === 'scatter') {
      const t = window.setTimeout(() => onDone?.(), 900)
      return () => window.clearTimeout(t)
    }
    return undefined
  }, [count, phase, onDone, text.length])

  let theme = ''
  try { theme = localStorage.getItem('mekabricks-theme') || '' } catch { theme = '' }

  const letters = text.split('')
  return <div className="app-shell font-body text-ink" data-theme={theme || undefined}>
    <div className={`loader-screen${phase === 'scatter' ? ' is-scatter' : ''}`} aria-label="Loading MEKABRICKS" role="status">
      <div className="loader-inner">
        <div className="loader-word" aria-label={text}>
          {letters.map((char, i) => {
            const visible = i < count
            const dir = i % 4
            const style = {
              '--sx': `${(i - 4.5) * 18}px`,
              '--sy': `${(dir === 0 ? -1 : dir === 1 ? 1 : dir === 2 ? -0.6 : 0.8) * 120}px`,
              '--sr': `${(i % 2 === 0 ? 1 : -1) * (18 + i * 5)}deg`,
              '--sd': `${i * 35}ms`,
            }
            return <span key={i} className={`loader-letter${visible ? ' is-visible' : ''}${phase === 'scatter' ? ' is-scatter' : ''}`} style={style} aria-hidden="true">{char}</span>
          })}
        </div>
        <p className="loader-sub">{phase === 'typing' ? 'Building strength...' : 'MEKA BRICKS'}</p>
      </div>
    </div>
  </div>
}

function SectionSkeleton({ label = '' }) {
  return <div className="section-skeleton" aria-hidden="true">
    <div className="section-skeleton-head">
      <span className="skeleton-line skeleton-line-kicker" />
      <span className="skeleton-line skeleton-line-title" />
      {label ? <span className="skeleton-line skeleton-line-label">{label}</span> : null}
    </div>
    <div className="section-skeleton-grid">
      <div className="skeleton-card" />
      <div className="skeleton-card" />
      <div className="skeleton-card" />
      <div className="skeleton-card" />
    </div>
  </div>
}

function DeferredMount({ rootMargin = '400px 0px', placeholder, children }) {
  const ref = useRef(null)
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (show) return undefined
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') { setShow(true); return undefined }
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShow(true); obs.disconnect() }
    }, { rootMargin })
    obs.observe(node)
    return () => obs.disconnect()
  }, [show, rootMargin])
  return <div ref={ref}>{show ? children : placeholder}</div>
}

function TypedText({ text, speed = 22 }) {
  const [value, setValue] = useState('')
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setValue(text)
      return undefined
    }
    setValue('')
    let i = 0
    const timer = window.setInterval(() => {
      i += 1
      setValue(text.slice(0, i))
      if (i >= text.length) window.clearInterval(timer)
    }, speed)
    return () => window.clearInterval(timer)
  }, [text, speed])
  const done = value.length >= text.length
  return <>{value}<span className={`typing-caret${done ? ' is-done' : ''}`} aria-hidden="true">|</span></>
}

function SectionLink({ id, label, active, onNavigate, closeMenu = false }) {
  return <a className={active ? 'nav-link is-active' : 'nav-link'} href={`${basePath}#${id}`} aria-current={active ? 'location' : undefined} onClick={(event) => { event.preventDefault(); onNavigate(id) }}>{label}</a>
}

function LanguageSwitch({ language, setLanguage, c }) {
  return <div className="language-switch toggle-style-segment" role="group" aria-label={c('chooseLanguage')}>
    <button type="button" className={language === 'en' ? 'is-active' : ''} aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
    <button type="button" className={language === 'fr' ? 'is-active' : ''} aria-pressed={language === 'fr'} onClick={() => setLanguage('fr')}>FR</button>
  </div>
}

function Reveal({ as = 'div', children, from = 'left', delay = 0, className, style, amount = 0.18, ...props }) {
  const reduce = useReducedMotion()
  const Tag = motion[as] || motion.div
  const x = from === 'left' ? -48 : from === 'right' ? 48 : 0
  const y = from === 'up' ? 28 : 0
  if (reduce) return <Tag className={className} style={style} {...props}>{children}</Tag>
  return <Tag
    className={className}
    style={style}
    initial={{ opacity: 0, x, y }}
    whileInView={{ opacity: 1, x: 0, y: 0 }}
    viewport={{ once: true, amount }}
    transition={{ duration: 0.68, delay, ease: [0.22, 1, 0.36, 1] }}
    {...props}
  >{children}</Tag>
}

function SectionHeading({ kicker, title, description, headingId }) {
  return <Reveal from="left" className="section-heading mb-8 grid grid-cols-1 items-end gap-2.5 md:grid-cols-[1fr_minmax(260px,.7fr)] md:gap-10">
    <div><p className="eyebrow">{kicker}</p><h2 id={headingId} className="max-w-[680px] font-display text-4xl font-semibold leading-[.98] tracking-[-.01em] text-ink sm:text-5xl lg:text-[clamp(38px,4.3vw,56px)]">{title}</h2></div>
    {description && <p className="m-0 mb-1 max-w-[500px] text-xs leading-[1.75] text-muted sm:text-[13px]">{description}</p>}
  </Reveal>
}

function CategoryCard({ product, index, name, c, saved, onToggleSaved, onBrowse }) {
  return <article className="category-card group isolate flex min-w-0 flex-col overflow-hidden rounded-[10px] border border-line bg-surface shadow-none transition duration-200 hover:-translate-y-1 hover:shadow-soft" style={{ '--stack-index': index }}>
    <button
      aria-label={`${saved ? c('removeSaved') : c('saveCategory')}: ${name}`}
      aria-pressed={saved}
      className={`category-save-button${saved ? ' is-saved' : ''}`}
      onClick={onToggleSaved}
      title={saved ? c('removeSaved') : c('saveCategory')}
      type="button"
    >
      <Bookmark aria-hidden="true" fill={saved ? 'currentColor' : 'none'} size={17} />
    </button>
    <button type="button" className="category-image-button relative block aspect-[4/3] w-full overflow-hidden border-0 bg-surface-3 p-0 text-left" onClick={onBrowse} aria-label={`${c('browse')}: ${name}`}>
      <ImageWithFallback src={product.image} imageData={product.imageData} sizes="(max-width: 420px) 92vw, (max-width: 720px) 46vw, (max-width: 1150px) 31vw, 410px" alt={`${name} · ${c('imagesNote')}`} unavailableLabel={product.items.length ? c('imageUnavailable') : c('noReferencePhotos')} style={{ viewTransitionName: `product-image-${product.id}` }} />
      <span className="category-index">0{index + 1}</span>
      <span className="category-image-action">{c('browse')} <ArrowRight size={15} /></span>
    </button>
    <div className="category-card-copy p-3 sm:p-[17px]"><div><h3 className="m-0 font-display text-xl font-semibold leading-[.98] text-ink sm:text-[25px]">{name}</h3>{product.items.length
      ? <p className="category-hook">{c(materialCaptionKey(product.id, 0))}{' '}<span>{product.items.length} {c('referencePhotos')} · {c('detailsToConfirm')}</span></p>
      : <p>{c('noReferencePhotos')}</p>}</div>
      <div className="category-card-actions mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5"><button className="text-action inline-flex min-h-10 items-center gap-2 border-0 bg-transparent text-[11px] font-bold text-action dark:text-[#ff9a5b]" type="button" onClick={onBrowse}>{c('seeMore')} <ArrowRight size={15} /></button></div>
    </div>
  </article>
}

function CategoryDetail({ product, detail, name, c, language, headingRef, onBack, onAdd, quoteCount }) {
  const [quantities, setQuantities] = useState({})
  useEffect(() => setQuantities({}), [product?.id])
  if (!product) return <div className="empty-state"><Blocks size={24} /><p>{c('detailsToConfirm')}</p><button type="button" className="button button-secondary" onClick={onBack}>{c('backToCategories')}</button></div>
  return <div className="category-detail py-1 pb-1.5">
    <button className="back-link" type="button" onClick={onBack}><ArrowLeft size={16} />{c('backToCategories')}</button>
    <div className="category-detail-heading"><div><p className="eyebrow">{c('rangeKicker')}</p><h2 ref={headingRef} tabIndex="-1">{name}</h2><p>{c('categoryIntro')}</p></div><span className="detail-count"><ShoppingBasket size={17} />{quoteCount} {c('quoteItems')}</span></div>

    {detail && <div className="category-overview mb-5 grid grid-cols-1 gap-5 rounded-[10px] border border-line bg-surface p-4 sm:p-[22px] lg:grid-cols-[minmax(0,1.12fr)_minmax(260px,.88fr)] lg:gap-6">
      <div className="category-overview-copy">
        <p className="eyebrow">{c('productOverview')}</p>
        <h3>{detail.tagline}</h3>
        <p>{detail.description}</p>
        <h4>{c('typicalApplications')}</h4>
        <ul>{detail.applications.map((application) => <li key={application}><Check aria-hidden="true" size={14} />{application}</li>)}</ul>
      </div>
      <dl className="category-specs">
        <div><dt>{c('typeLabel')}</dt><dd>{detail.type}</dd></div>
        <div><dt>{c('fitLabel')}</dt><dd>{detail.fit}</dd></div>
        <div><dt>{c('placementLabel')}</dt><dd>{detail.placement}</dd></div>
        <div><dt>{c('confirmLabel')}</dt><dd>{detail.confirmNote}</dd></div>
      </dl>
    </div>}

    {product.items.length ? <div className="variation-grid grid grid-cols-1 gap-3.5 min-[421px]:grid-cols-2 lg:grid-cols-3 lg:gap-3.5">{product.items.map((item, index) => {
      const itemName = item.labelKey ? c(item.labelKey) : (item.size || `${c('referencePhoto')} ${index + 1}`)
      const description = c(materialCaptionKey(product.id, index))
      const quantity = quantities[item.id] || 1
      return <article className="variation-card group relative isolate min-w-0 overflow-hidden rounded-[9px] border border-line bg-surface transition duration-200 hover:-translate-y-1 hover:shadow-soft" key={item.id}>
        <div className="variation-image"><ImageWithFallback src={item.image} imageData={item.imageData} sizes="(max-width: 420px) 92vw, (max-width: 720px) 46vw, (max-width: 1150px) 31vw, 410px" alt={`${name} · ${itemName} · ${description}`} unavailableLabel={c('imageUnavailable')} style={index === 0 && item.image === product.image ? { viewTransitionName: `product-image-${product.id}` } : undefined} /><span>{c('detailsToConfirm')}</span></div>
        <div className="variation-copy"><p className="eyebrow">{name}</p><h3>{itemName}</h3><p className="variation-hint">{description}</p>
          {product.id === 'cement' && <div className="cement-specs"><div><span>{c('cementType')}</span><b>{c('detailsToConfirm')}</b></div><div><span>{c('bagWeight')}</span><b>{c('detailsToConfirm')}</b></div></div>}
          <div className="variation-action-row"><label><span>{c('quantity')}{product.id === 'cement' ? ` · ${c('bagUnit')}` : ''}</span><input type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantities((current) => ({ ...current, [item.id]: Math.max(1, Number(event.target.value) || 1) }))} /></label><button className="button button-primary" type="button" onClick={() => onAdd(product, item, quantity)}><Plus size={16} />{c('addOption')}</button></div>
        </div>
      </article>
    })}</div> : <div className="empty-state"><Blocks size={24} /><p>{c('emptyCategory')}</p></div>}

    {detail?.faqs?.length > 0 && <div className="category-faqs">
      <h3>{c('categoryFaqs')}</h3>
      <div className="faq-grid">{detail.faqs.map((faq) => <details className="faq-card" key={faq.question}><summary>{faq.question}<Plus size={18} /></summary><p>{faq.answer}</p></details>)}</div>
    </div>}

    <p className="catalog-note"><CircleHelp size={17} />{c('stockNotice')}</p>
  </div>
}

function NumberField({ label, value, setValue, unit, min, step }) {
  const id = `calc-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return <label className="form-field" htmlFor={id}><span>{label}</span><span className="unit-input"><input id={id} type="number" min={min} step={step} value={value} onChange={(event) => setValue(event.target.value)} /><b>{unit}</b></span></label>
}

function ProcessStep({ icon, title, detail }) {
  return <div className="process-step flex items-start gap-3 border-t border-line pt-3"><span className="process-icon grid h-9 w-9 flex-none place-items-center rounded-md bg-surface-2 text-action">{icon}</span><div><h3 className="mb-1 mt-0 font-display text-xl font-semibold leading-none text-ink">{title}</h3><p className="m-0 text-[10px] leading-[1.55] text-muted">{detail}</p></div></div>
}

function useRollingNumber(value) {
  const [displayValue, setDisplayValue] = useState(value)
  const currentValue = useRef(value)

  useEffect(() => {
    const startValue = currentValue.current
    if (startValue === value) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      currentValue.current = value
      setDisplayValue(value)
      return undefined
    }

    const startedAt = performance.now()
    const duration = 280
    let frame = 0
    const update = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration)
      const eased = 1 - (1 - progress) ** 3
      const nextValue = Math.round(startValue + (value - startValue) * eased)
      currentValue.current = nextValue
      setDisplayValue(nextValue)
      if (progress < 1) frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [value])

  return displayValue
}

function DeliveryButton({ children, className = '', type = 'button', disabled = false }) {
  const [sending, setSending] = useState(false)
  const timeoutRef = useRef(null)
  useEffect(() => () => window.clearTimeout(timeoutRef.current), [])
  return <button className={`button delivery-button ${className} ${sending ? 'is-sending' : ''}`} type={type} disabled={disabled} aria-busy={sending} onClick={() => {
    setSending(true)
    window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => setSending(false), 1100)
  }}>
    <span className="delivery-label">{children}</span><span className="delivery-truck" aria-hidden="true"><Truck size={20} /></span>
  </button>
}

function WhatsAppIcon({ size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d="M16.02 3.1C8.91 3.1 3.13 8.78 3.13 15.78c0 2.25.61 4.45 1.78 6.4L3 29l7.1-1.85a13.1 13.1 0 0 0 5.92 1.4h.01c7.1 0 12.88-5.69 12.88-12.68 0-3.39-1.34-6.58-3.77-8.98a12.9 12.9 0 0 0-9.12-3.79Z" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
    <path d="M12.15 9.65c-.27-.6-.55-.61-.81-.62h-.69c-.24 0-.63.09-.96.45-.33.36-1.26 1.22-1.26 2.98s1.29 3.46 1.47 3.7c.18.24 2.49 3.94 6.15 5.36 3.04 1.18 3.66.95 4.32.89.66-.06 2.13-.86 2.43-1.69.3-.83.3-1.54.21-1.69-.09-.15-.33-.24-.69-.42-.36-.18-2.13-1.05-2.46-1.17-.33-.12-.57-.18-.81.18-.24.36-.93 1.17-1.14 1.41-.21.24-.42.27-.78.09-.36-.18-1.52-.56-2.89-1.78-1.07-.95-1.79-2.12-2-2.48-.21-.36-.02-.55.16-.73.16-.16.36-.42.54-.63.18-.21.24-.36.36-.6.12-.24.06-.45-.03-.63-.09-.18-.78-1.94-1.1-2.62Z" fill="currentColor" />
  </svg>
}

function InstagramIcon({ size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="17.3" cy="6.7" r="1" fill="currentColor" />
  </svg>
}

function TikTokIcon({ size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M14.5 3c.3 1.77 1.2 3.3 2.67 4.32A7.2 7.2 0 0 0 20 8.38v2.77a9.7 9.7 0 0 1-4.2-1.12v5.34A5.87 5.87 0 1 1 9.93 9.5v2.9a2.98 2.98 0 1 0 2.1 2.86V3h2.47Z" />
  </svg>
}

export default App
