import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Blocks,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ImageOff,
  MapPin,
  Menu,
  Moon,
  Phone,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBasket,
  Sun,
  Truck,
  X,
} from 'lucide-react'
import { business, heroSlides, photos, products, whatsappLink, whatsappPhoneNumber } from './data/content.js'
import uiCopy from './data/uiCopy.js'
import './index.css'
import { withTransition } from './lib/transition.js'
import { useReveal } from './hooks/useReveal.js'

const navigation = [
  ['home', 'navHome'],
  ['about', 'navAbout'],
  ['products', 'navProducts'],
  ['gallery', 'navGallery'],
  ['calculator', 'navCalculator'],
  ['location', 'navLocation'],
  ['contact', 'navContact'],
]

const categoryKeys = {
  foundation: 'categoryFoundation',
  building: 'categoryBuilding',
  'floor-decking': 'categoryDecking',
  paving: 'categoryPaving',
  cement: 'categoryCement',
  'other-cement-materials': 'categoryOther',
}

function App() {
  useReveal()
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
  const [activeSection, setActiveSection] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState(null)
  const [basket, setBasket] = useState([])
  const [heroSlide, setHeroSlide] = useState(0)
  const [retiringHeroSlide, setRetiringHeroSlide] = useState(null)
  const [heroPaused, setHeroPaused] = useState(false)
  const [galleryFilter, setGalleryFilter] = useState('all')
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [wallLength, setWallLength] = useState('10')
  const [wallHeight, setWallHeight] = useState('3')
  const [openings, setOpenings] = useState('4')
  const [waste, setWaste] = useState('5')
  const [blockFace, setBlockFace] = useState('40 × 20 cm')
  const [contactName, setContactName] = useState('')
  const [projectLocation, setProjectLocation] = useState('')
  const [enquiry, setEnquiry] = useState('')
  const [geoState, setGeoState] = useState({ status: 'idle', coordinates: null })
  const [mapView, setMapView] = useState('roadmap')
  const [footerVisible, setFooterVisible] = useState(false)
  const menuButtonRef = useRef(null)
  const footerRef = useRef(null)
  const categoryHeadingRef = useRef(null)
  const lightboxRef = useRef(null)
  const lightboxTriggerRef = useRef(null)
  const touchStartX = useRef(null)
  const touchStartY = useRef(null)
  const touchStartAt = useRef(0)
  const heroRequest = useRef(0)
  const retireHeroTimer = useRef(0)

  useEffect(() => () => window.clearTimeout(retireHeroTimer.current), [])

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
    const existing = [...document.querySelectorAll('.hero-slide')].find((image) => image.currentSrc.endsWith(encodeURI(heroSlides[index].split('/').pop())))
    if (existing?.complete && existing.naturalWidth > 0) {
      heroRequest.current += 1
      activateHeroSlide(index)
      return
    }
    const request = ++heroRequest.current
    const image = new window.Image()
    image.decoding = 'async'
    image.onload = () => { if (request === heroRequest.current) activateHeroSlide(index) }
    image.onerror = () => { if (request === heroRequest.current) activateHeroSlide(index) }
    image.src = heroSlides[index]
  }

  const c = (key) => uiCopy[language][key] || uiCopy.en[key] || key
  const categoryName = (product) => c(categoryKeys[product.id] || 'categoryOther')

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
    const previousRestoration = window.history.scrollRestoration
    const root = document.documentElement
    const previousScrollBehavior = root.style.scrollBehavior
    window.history.scrollRestoration = 'manual'
    root.style.scrollBehavior = 'auto'
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
    setActiveSection('home')
    window.scrollTo(0, 0)
    const frame = window.requestAnimationFrame(() => { root.style.scrollBehavior = previousScrollBehavior })
    return () => {
      window.cancelAnimationFrame(frame)
      root.style.scrollBehavior = previousScrollBehavior
      window.history.scrollRestoration = previousRestoration
    }
  }, [])

  useEffect(() => {
    const restoreFromHistory = () => {
      const id = window.location.hash.slice(1) || 'home'
      if (!navigation.some(([sectionId]) => sectionId === id) && id !== 'quote-list') return
      setActiveSection(id === 'quote-list' ? 'products' : id)
      setMenuOpen(false)
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    window.addEventListener('popstate', restoreFromHistory)
    return () => window.removeEventListener('popstate', restoreFromHistory)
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
    if (heroPaused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => goToHeroSlide((heroSlide + 1) % heroSlides.length), 6500)
    return () => window.clearInterval(timer)
  }, [heroPaused, heroSlide])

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
  const estimateInvalid = ![wallArea, openingArea, Number(waste)].every(Number.isFinite)
    || Number(wallLength) <= 0
    || Number(wallHeight) <= 0
    || openingArea < 0
    || openingArea >= wallArea
    || Number(waste) < 0
  const blockFaceArea = blockFace === '40 × 15 cm' ? 0.06 : 0.08
  const estimatedBlocks = estimateInvalid
    ? 0
    : Math.ceil((netArea / blockFaceArea) * (1 + Number(waste) / 100))
  const rollingEstimate = useRollingNumber(estimatedBlocks)

  const galleryImages = useMemo(() => products.flatMap((product) => product.items.map((item, index) => ({
    id: item.id,
    src: item.image,
    categoryId: product.id,
    category: categoryName(product),
    caption: `${categoryName(product)} · ${c('referencePhoto')} ${index + 1}`,
  }))), [language])

  const visibleGallery = galleryFilter === 'all'
    ? galleryImages
    : galleryImages.filter((item) => item.categoryId === galleryFilter)
  const currentLightboxImage = lightboxIndex === null ? null : visibleGallery[lightboxIndex]

  const navigateTo = (id) => {
    if (!navigation.some(([sectionId]) => sectionId === id) && id !== 'quote-list') return
    setActiveSection(id === 'quote-list' ? 'products' : id)
    setMenuOpen(false)
    if (window.location.hash !== `#${id}`) {
      window.history.pushState({ mekabricksSection: id }, '', `#${id}`)
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (menuOpen) requestAnimationFrame(() => menuButtonRef.current?.focus())
  }

  const openCategory = (id) => {
    withTransition(() => setActiveCategory(id))
    setActiveSection('products')
    if (window.location.hash !== '#products') window.history.pushState({ mekabricksSection: 'products' }, '', '#products')
    requestAnimationFrame(() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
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
  }

  const quoteLabel = (item) => {
    const product = products.find((entry) => entry.id === item.productId)
    if (!product || item.variantIndex === null) return product ? categoryName(product) : c('detailsToConfirm')
    const variant = product.items[item.variantIndex]
    return `${categoryName(product)} · ${variant?.size || `${c('referencePhoto')} ${item.variantIndex + 1}`}`
  }

  const updateQuantity = (id, quantity) => {
    const safeQuantity = Number(quantity)
    if (!Number.isFinite(safeQuantity) || safeQuantity < 1) return
    setBasket((current) => current.map((item) => item.id === id ? { ...item, quantity: safeQuantity } : item))
  }

  const sendBasket = () => {
    const lines = basket.map((item) => `• ${quoteLabel(item)} · ${c('quantity')}: ${item.quantity}`).join('\n')
    const opening = language === 'fr'
      ? 'Bonjour MEKABRICKS, merci de confirmer un devis pour :'
      : 'Hello MEKABRICKS, please confirm a quotation for:'
    const closing = language === 'fr'
      ? 'Merci de confirmer les dimensions, disponibilités et prix actuels.'
      : 'Please confirm current dimensions, availability and prices.'
    window.open(whatsappLink(`${opening}\n${lines}\n${closing}`), '_blank', 'noopener,noreferrer')
  }

  const sendEstimate = () => {
    const text = language === 'fr'
      ? `Bonjour MEKABRICKS, merci de confirmer un devis pour ${estimatedBlocks} blocs. Mur : ${wallLength} m × ${wallHeight} m. Ouvertures : ${openings} m². Face du bloc : ${blockFace}. Marge de perte : ${waste} %.`
      : `Hello MEKABRICKS, please confirm a quotation for ${estimatedBlocks} blocks. Wall: ${wallLength} m × ${wallHeight} m. Openings: ${openings} m². Block face: ${blockFace}. Waste allowance: ${waste}%.`
    window.open(whatsappLink(text), '_blank', 'noopener,noreferrer')
  }

  const sendContact = (event) => {
    event.preventDefault()
    const text = language === 'fr'
      ? `Bonjour MEKABRICKS, je m'appelle ${contactName}.\nLieu du projet : ${projectLocation}\nDemande : ${enquiry}`
      : `Hello MEKABRICKS, my name is ${contactName}.\nProject location: ${projectLocation}\nEnquiry: ${enquiry}`
    window.open(whatsappLink(text), '_blank', 'noopener,noreferrer')
  }

  const findMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoState({ status: 'unsupported', coordinates: null })
      return
    }
    setGeoState({ status: 'loading', coordinates: null })
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setGeoState({ status: 'ready', coordinates: { lat: coords.latitude, lng: coords.longitude } }),
      () => setGeoState({ status: 'denied', coordinates: null }),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    )
  }

  const openLightbox = (index, trigger) => {
    lightboxTriggerRef.current = trigger
    setLightboxIndex(index)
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
  const mapSearchArea = confirmedAddress || 'Yaoundé, Cameroon'
  const mapViewCodes = { roadmap: 'm', satellite: 'k', hybrid: 'h', terrain: 'p' }
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapSearchArea)}`
  const directionsUrl = confirmedAddress && geoState.coordinates
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${geoState.coordinates.lat},${geoState.coordinates.lng}`)}&destination=${encodeURIComponent(confirmedAddress)}`
    : null

  return (
    <div className={`app-shell${menuOpen ? ' mobile-menu-open' : ''}${footerVisible ? ' footer-is-visible' : ''}`} data-theme={theme}>
      <div className="topbar">
        <div className="site-wrap topbar-inner">
          <span><MapPin size={14} aria-hidden="true" />{c('serviceArea')}</span>
          <span>{c('shortPromise')}</span>
          <a href={`tel:+${whatsappPhoneNumber}`}><Phone size={14} aria-hidden="true" />+237 658 622 178</a>
        </div>
      </div>

      <header className="site-header">
        <div className="site-wrap header-inner">
          <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); navigateTo('home') }} aria-label="MEKABRICKS home">
            <img src="/mekabricks-logo.png" alt="MEKABRICKS" />
          </a>
          <nav className="desktop-nav" aria-label={language === 'fr' ? 'Navigation principale' : 'Main navigation'}>
            {navigation.map(([id, key]) => <SectionLink key={id} id={id} label={c(key)} active={activeSection === id} onNavigate={navigateTo} />)}
          </nav>
          <div className="header-actions">
            <a className="quote-nav" aria-label={`${c('quoteList')} (${basket.reduce((total, item) => total + item.quantity, 0)})`} href="#quote-list" onClick={(event) => { event.preventDefault(); navigateTo('quote-list') }}>
              <ShoppingBasket size={17} aria-hidden="true" />
              {basket.length > 0 && <b>{basket.reduce((total, item) => total + item.quantity, 0)}</b>}
            </a>
            <LanguageSwitch language={language} setLanguage={setLanguage} c={c} />
            <button className="theme-toggle" type="button" onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')} aria-label={c('chooseTheme')} title={c('chooseTheme')}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button ref={menuButtonRef} className={`menu-toggle${menuOpen ? ' is-open' : ''}`} type="button" aria-label={menuOpen ? c('closeMenu') : c('openMenu')} aria-controls="mobile-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
        <div className={`mobile-menu-layer${menuOpen ? ' is-open' : ''}`} aria-hidden={!menuOpen} onClick={(event) => { if (event.target === event.currentTarget) setMenuOpen(false) }}>
          <nav className="mobile-nav" id="mobile-navigation" aria-label={language === 'fr' ? 'Navigation mobile' : 'Mobile navigation'} inert={!menuOpen}>
            {navigation.map(([id, key]) => <SectionLink key={id} id={id} label={c(key)} active={activeSection === id} onNavigate={navigateTo} closeMenu />)}
          </nav>
        </div>
      </header>

      <main>
        <section className="hero-section" id="home" aria-labelledby="hero-title">
          <div className="hero-media" aria-hidden="true">
            {heroSlides.map((src, index) => {
              const isCurrent = index === heroSlide
              const isNext = index === (heroSlide + 1) % heroSlides.length
              const isRetiring = index === retiringHeroSlide && !isCurrent
              if (!isCurrent && !isNext && !isRetiring) return null
              return <img key={src} className={`hero-slide${isCurrent ? ' is-active' : ''}${isRetiring ? ' is-retiring' : ''}`} src={src} alt="" loading={isCurrent ? 'eager' : 'lazy'} fetchPriority={isCurrent && heroSlide === 0 ? 'high' : 'auto'} decoding="async" />
            })}
            <div className="hero-shade" />
          </div>
          <div className="site-wrap hero-layout">
            <div className="hero-copy">
              <p className="hero-eyebrow"><span />{c('heroEyebrow')}</p>
              <h1 id="hero-title">{c('heroLine1')}<br /><em>{c('heroLine2')}</em></h1>
              <p className="hero-lead">{c('heroBody')}</p>
              <div className="hero-actions">
                <button className="button button-primary" type="button" onClick={() => navigateTo('products')}>{c('exploreProducts')} <ArrowRight size={17} /></button>
                <a className="button button-whatsapp" href={whatsappLink(language === 'fr' ? 'Bonjour MEKABRICKS, je souhaite demander un devis.' : 'Hello MEKABRICKS, I would like to request a quote.')} target="_blank" rel="noreferrer"><WhatsAppIcon size={17} />{c('whatsappQuote')}</a>
              </div>
              <div className="hero-proof"><span><Check size={15} />{c('heroProof1')}</span><span><Check size={15} />{c('heroProof2')}</span></div>
            </div>
            <div className="hero-caption"><span>01 / 0{heroSlides.length}</span><span>{c('imagesNote')}</span></div>
          </div>
          <div className="hero-controls" aria-label={language === 'fr' ? 'Contrôles du diaporama' : 'Slideshow controls'}>
            {heroSlides.map((slide, index) => <button key={slide} type="button" className={index === heroSlide ? 'slide-dot is-current' : 'slide-dot'} aria-label={`${c('slideLabel')} ${index + 1}`} aria-pressed={index === heroSlide} onClick={() => goToHeroSlide(index)} />)}
            <button className="slide-pause" type="button" onClick={() => setHeroPaused((paused) => !paused)} aria-label={heroPaused ? c('playSlides') : c('pauseSlides')} title={heroPaused ? c('playSlides') : c('pauseSlides')}>{heroPaused ? '▶' : 'Ⅱ'}</button>
          </div>
          <button className="hero-down" type="button" onClick={() => navigateTo('products')} aria-label={c('exploreProducts')}><ArrowDownRight size={20} /></button>
        </section>

        <section className="intro-section" aria-labelledby="intro-title">
          <div className="site-wrap intro-grid">
            <div><p className="eyebrow">{c('introKicker')}</p><h2 id="intro-title">{c('introTitle')}</h2></div>
            <div><p>{c('introBody')}</p><button className="text-action" type="button" onClick={() => navigateTo('about')}>{c('aboutLink')} <ArrowRight size={16} /></button></div>
          </div>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="site-wrap about-layout">
            <div className="about-photo"><ImageWithFallback src={photos.about} alt={language === 'fr' ? 'Blocs de béton MEKABRICKS' : 'MEKABRICKS concrete building blocks'} /><span>{c('imagesNote')}</span></div>
            <div className="about-copy"><p className="eyebrow">{c('aboutKicker')}</p><h2 id="about-title">{c('aboutTitle')}</h2><p>{c('aboutBody')}</p>
              <div className="process-list">
                <ProcessStep icon={<Blocks size={19} />} title={c('stepChoose')} detail={c('stepChooseBody')} />
                <ProcessStep icon={<ShieldCheck size={19} />} title={c('stepQuote')} detail={c('stepQuoteBody')} />
                <ProcessStep icon={<Truck size={19} />} title={c('stepDelivery')} detail={c('stepDeliveryBody')} />
              </div>
            </div>
          </div>
        </section>

        <section className="catalog-section" id="products" aria-labelledby="catalog-title">
          <div className="site-wrap">
            {!activeCategory ? <>
              <SectionHeading kicker={c('rangeKicker')} title={c('rangeTitle')} description={c('rangeBody')} headingId="catalog-title" />
              <div className="category-grid">
                {products.map((product, index) => <CategoryCard key={product.id} product={product} index={index} name={categoryName(product)} c={c} onBrowse={() => openCategory(product.id)} />)}
              </div>
              <p className="catalog-note"><CircleHelp size={17} />{c('stockNotice')}</p>
            </> : <CategoryDetail
              product={products.find((item) => item.id === activeCategory)}
              name={categoryName(products.find((item) => item.id === activeCategory))}
              c={c}
              headingRef={categoryHeadingRef}
              onBack={() => {
                withTransition(() => setActiveCategory(null))
                requestAnimationFrame(() => document.getElementById('catalog-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
              }}
              onAdd={addToQuote}
              quoteCount={basket.reduce((total, item) => total + item.quantity, 0)}
            />}

            <section className="quote-panel" id="quote-list" aria-labelledby="quote-title">
              <div className="quote-heading">
                <p className="eyebrow">{c('quoteKicker')}</p>
                <h3 id="quote-title">{basket.length ? `${basket.reduce((total, item) => total + item.quantity, 0)} ${c('quoteItems')}` : c('quoteEmpty')}</h3>
                <p>{basket.length ? c('stockNotice') : c('quoteEmptyBody')}</p>
              </div>
              {basket.length > 0 && <div className="quote-lines">{basket.map((item) => <div className="quote-line" key={item.id}>
                <span>{quoteLabel(item)}</span>
                <label><span className="sr-only">{c('quantity')} · {quoteLabel(item)}</span><input type="number" min="1" step="1" value={item.quantity} onChange={(event) => updateQuantity(item.id, event.target.value)} /></label>
                <button type="button" className="remove-line" onClick={() => setBasket((current) => current.filter((line) => line.id !== item.id))}>{c('removeItem')}</button>
              </div>)}</div>}
              <div className="quote-actions">
                <button className="button button-primary" type="button" disabled={!basket.length} onClick={sendBasket}><WhatsAppIcon size={17} />{c('sendList')}</button>
                {basket.length > 0 && <button className="clear-quote" type="button" onClick={() => setBasket([])}>{c('clearList')}</button>}
              </div>
            </section>
          </div>
        </section>

        <section className="gallery-section" id="gallery" aria-labelledby="gallery-title">
          <div className="site-wrap">
            <SectionHeading kicker={c('galleryKicker')} title={c('galleryTitle')} description={c('galleryBody')} headingId="gallery-title" />
            <div className="gallery-filters" role="group" aria-label={language === 'fr' ? 'Filtrer les images' : 'Filter images'}>
              {galleryFilters.map((filter) => <button key={filter.id} type="button" className={galleryFilter === filter.id ? 'filter-chip is-selected' : 'filter-chip'} aria-pressed={galleryFilter === filter.id} onClick={() => { setGalleryFilter(filter.id); setLightboxIndex(null) }}>{filter.label}</button>)}
            </div>
            {visibleGallery.length ? <div className="gallery-grid">
              {visibleGallery.map((image, index) => <button className={`gallery-tile gallery-shape-${index % 4}`} key={image.id} type="button" onClick={(event) => openLightbox(index, event.currentTarget)} aria-label={`${c('openImage')}: ${image.caption}`}>
                <ImageWithFallback src={image.src} alt={`${image.category} · ${c('imagesNote')}`} />
                <span className="gallery-caption">{image.caption}</span>
              </button>)}
            </div> : <div className="empty-state"><ImageOff size={22} /><p>{c('noReferencePhotos')}</p></div>}
          </div>
        </section>

        <section className="calculator-section" id="calculator" aria-labelledby="calculator-title">
          <div className="site-wrap">
            <SectionHeading kicker={c('calculatorKicker')} title={c('calculatorTitle')} description={c('calculatorBody')} headingId="calculator-title" />
            <div className="calculator-layout">
              <form className="calculator-form" onSubmit={(event) => { event.preventDefault(); if (!estimateInvalid) sendEstimate() }}>
                <div className="calc-form-heading"><Ruler size={19} /><h3>{language === 'fr' ? 'Dimensions du mur' : 'Wall measurements'}</h3></div>
                <div className="calc-fields">
                  <NumberField label={c('wallLength')} value={wallLength} setValue={setWallLength} unit="m" min="0.1" step="0.1" />
                  <NumberField label={c('wallHeight')} value={wallHeight} setValue={setWallHeight} unit="m" min="0.1" step="0.1" />
                  <NumberField label={c('openings')} value={openings} setValue={setOpenings} unit={c('squareMetres')} min="0" step="0.1" />
                  <label className="form-field"><span>{c('blockFace')}</span><select value={blockFace} onChange={(event) => setBlockFace(event.target.value)}><option>40 × 20 cm</option><option>40 × 15 cm</option></select></label>
                  <NumberField label={c('waste')} value={waste} setValue={setWaste} unit="%" min="0" step="1" />
                </div>
                <p className={estimateInvalid ? 'form-help is-error' : 'form-help'}><CircleHelp size={16} />{estimateInvalid ? c('invalidMeasurements') : c('estimateNote')}</p>
              </form>
              <div className="estimate-panel" aria-live="polite">
                <p className="eyebrow">{c('estimateLabel')}</p>
                <div className="estimate-number" aria-live="polite" aria-atomic="true"><span aria-hidden="true">{rollingEstimate.toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US')}</span><span className="sr-only">{estimatedBlocks.toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US')}</span></div>
                <strong>{c('blocks')}</strong>
                <div className="estimate-divider" />
                <div className="estimate-row"><span>{c('netArea')}</span><b>{Math.max(0, netArea).toFixed(2)} {c('squareMetres')}</b></div>
                <div className="estimate-row"><span>{c('waste')}</span><b>{waste}%</b></div>
                <button className="button button-whatsapp" type="button" disabled={estimateInvalid} onClick={sendEstimate}><WhatsAppIcon size={17} />{c('requestEstimate')}</button>
              </div>
            </div>
          </div>
        </section>

        <section className="location-section" id="location" aria-labelledby="location-title">
          <div className="site-wrap location-layout">
            <div className="location-copy"><p className="eyebrow">{c('mapKicker')}</p><h2 id="location-title">{c('mapTitle')}</h2><p>{c('mapBody')}</p>
              <div className="location-card"><span className="location-icon"><MapPin size={21} /></span><div><strong>{business.address || c('locationNotConfirmed')}</strong><p>{business.address || c('locationFallback')}</p></div></div>
              <div className="location-actions">
                <button className="button button-secondary" type="button" onClick={findMyLocation} disabled={geoState.status === 'loading'}><MapPin size={17} />{geoState.status === 'loading' ? (language === 'fr' ? 'Recherche…' : 'Finding location…') : c('useMyLocation')}</button>
                <a className="button button-primary" href={googleMapsUrl} target="_blank" rel="noreferrer">{c('googleMaps')} <ArrowRight size={16} /></a>
              </div>
              {geoState.status === 'ready' && <p className="geo-message"><Check size={16} />{c('currentLocationReady')}{directionsUrl && <a href={directionsUrl} target="_blank" rel="noreferrer">{c('route')}</a>}</p>}
              {geoState.status === 'unsupported' && <p className="geo-message is-error">{c('locationUnsupported')}</p>}
              {geoState.status === 'denied' && <p className="geo-message is-error">{c('locationDenied')}</p>}
            </div>
            <div className={`map-live-wrap${confirmedAddress ? '' : ' is-area-only'}`}>
              <iframe className="map-embed" title={confirmedAddress || (language === 'fr' ? 'Carte Google Maps de Yaoundé' : 'Google Maps view of Yaoundé')} src={`https://www.google.com/maps?q=${encodeURIComponent(mapSearchArea)}&t=${mapViewCodes[mapView]}&z=${confirmedAddress ? 15 : 11}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
              <div className="map-view-switch" role="group" aria-label={language === 'fr' ? 'Type de carte' : 'Map view'}>
                {[
                  ['roadmap', c('mapViewRoadmap')], ['satellite', c('mapViewSatellite')], ['hybrid', c('mapViewHybrid')], ['terrain', c('mapViewTerrain')],
                ].map(([id, label]) => <button key={id} type="button" className={mapView === id ? 'is-selected' : ''} aria-pressed={mapView === id} onClick={() => setMapView(id)}>{label}</button>)}
              </div>
              {!confirmedAddress && <div className="map-area-note"><MapPin size={16} /><span>{language === 'fr' ? 'Carte centrée sur Yaoundé ; adresse exacte de MEKABRICKS à confirmer.' : 'Map centered on Yaoundé; exact MEKABRICKS address is not confirmed.'}</span></div>}
            </div>
          </div>
        </section>

        <section className="faq-section" id="faq" aria-labelledby="faq-title">
          <div className="site-wrap"><SectionHeading kicker={c('faqKicker')} title={c('faqTitle')} description={c('faqBody')} headingId="faq-title" />
            <div className="faq-grid">{[1, 2, 3, 4].map((number) => <details className="faq-card" key={number}><summary>{c(`faqQuestion${number}`)}<Plus size={18} /></summary><p>{c(`faqAnswer${number}`)}</p></details>)}</div>
          </div>
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="site-wrap contact-layout">
            <div className="contact-intro"><p className="eyebrow">{c('contactKicker')}</p><h2 id="contact-title">{c('contactTitle')}</h2><p>{c('contactBody')}</p><a className="phone-link" href={`tel:+${whatsappPhoneNumber}`}><Phone size={18} />+237 658 622 178</a><p className="service-area"><MapPin size={16} />{c('serviceArea')}</p></div>
            <form className="contact-form" onSubmit={sendContact}>
              <label className="form-field"><span>{c('name')}</span><input required autoComplete="name" value={contactName} onChange={(event) => setContactName(event.target.value)} placeholder={c('namePlaceholder')} /></label>
              <label className="form-field"><span>{c('projectLocation')}</span><input required autoComplete="address-level2" value={projectLocation} onChange={(event) => setProjectLocation(event.target.value)} placeholder={c('placePlaceholder')} /></label>
              <label className="form-field"><span>{c('enquiry')}</span><textarea required rows="4" value={enquiry} onChange={(event) => setEnquiry(event.target.value)} placeholder={c('enquiryPlaceholder')} /></label>
              <DeliveryButton className="button-primary" type="submit"><WhatsAppIcon size={18} />{c('continueWhatsApp')}</DeliveryButton>
            </form>
          </div>
        </section>
      </main>

      <section className="footer-quote-band" aria-labelledby="footer-quote-title">
        <div className="site-wrap footer-quote-inner">
          <div><p className="footer-quote-kicker">{c('requestQuote')}</p><h2 id="footer-quote-title">{c('footerQuoteTitle')}</h2><p>{c('footerQuoteBody')}</p></div>
          <div className="footer-quote-actions"><a className="footer-cta-primary" href={whatsappLink(c('footerQuoteMessage'))} target="_blank" rel="noreferrer"><WhatsAppIcon size={18} />{c('footerQuoteButton')}</a><a className="footer-cta-secondary" href={'tel:+' + whatsappPhoneNumber}><Phone size={18} />{c('footerCallButton')}</a></div>
        </div>
      </section>

      <footer className="site-footer" ref={footerRef}>
        <div className="site-wrap footer-main">
          <div className="footer-brand">
            <a className="footer-logo-link" href="#home" aria-label="MEKABRICKS home" onClick={(event) => { event.preventDefault(); navigateTo('home') }}><img src="/mekabricks-logo.png" alt="" /></a>
            <h2>MEKABRICKS</h2><p>{c('footerDescription')}</p>
            <div className="footer-socials" role="group" aria-label={c('socialLinks')}>
              <span role="img" aria-label={c('facebookPending')} title={c('facebookPending')}><SocialMark platform="facebook" /></span>
              <span role="img" aria-label={c('instagramPending')} title={c('instagramPending')}><SocialMark platform="instagram" /></span>
              <span role="img" aria-label={c('linkedinPending')} title={c('linkedinPending')}><SocialMark platform="linkedin" /></span>
            </div>
            <small className="footer-social-note">{c('socialPending')}</small>
          </div>

          <nav className="footer-nav" aria-label={c('explore')}><h3>{c('footerQuickLinks')}</h3>
            {navigation.map(([id, key]) => <a key={id} href={'#' + id} onClick={(event) => { event.preventDefault(); navigateTo(id) }}>{c(key)}</a>)}
          </nav>

          <nav className="footer-products" aria-label={c('footerProducts')}><h3>{c('footerProducts')}</h3>
            {[
              ['foundation', 'categoryFoundation'], ['building', 'categoryBuilding'], ['floor-decking', 'footerFloorBlocks'], ['floor-decking', 'footerDeckingBlocks'], ['paving', 'categoryPaving'], [null, 'footerCementOther'],
            ].map(([id, key]) => <a key={key} href="#products" onClick={(event) => { event.preventDefault(); if (id) openCategory(id); else navigateTo('products') }}>{c(key)}</a>)}
          </nav>

          <div className="footer-contact"><h3>{c('footerContactLocation')}</h3>
            <a href={'tel:+' + whatsappPhoneNumber}><Phone size={17} />+237 658 622 178</a>
            <a href={whatsappLink(language === 'fr' ? 'Bonjour MEKABRICKS.' : 'Hello MEKABRICKS.')} target="_blank" rel="noreferrer"><WhatsAppIcon size={17} />WhatsApp</a>
            <span><MapPin size={17} />{c('footerYaounde')}</span>
            <span className="footer-serving"><MapPin size={17} />{c('footerServingDouala')}</span>
            {googleMapsUrl ? <a href={googleMapsUrl} target="_blank" rel="noreferrer"><MapPin size={17} />{c('footerDirections')}</a> : <a href="#location" onClick={(event) => { event.preventDefault(); navigateTo('location') }}><MapPin size={17} />{c('footerDirections')}</a>}
          </div>
        </div>
        <div className="site-wrap footer-bottom"><span>&copy; {new Date().getFullYear()} MEKABRICKS. {c('footerRights')}</span><button className="footer-back-top" type="button" onClick={() => navigateTo('home')}>{c('footerBackTop')}<ArrowUp size={16} /></button></div>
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
          <ImageWithFallback src={currentLightboxImage.src} alt={`${currentLightboxImage.caption} · ${c('imagesNote')}`} />
          <button className="lightbox-arrow lightbox-next" type="button" onClick={() => moveLightbox(1)} aria-label={c('nextImage')}><ChevronRight size={25} /></button>
          <div className="lightbox-caption"><strong>{currentLightboxImage.caption}</strong><span>{lightboxIndex + 1} / {visibleGallery.length} · {c('imagesNote')}</span></div>
        </div>
      </div>}

      <div className="mobile-contact-bar"><a className="mobile-call" href={`tel:+${whatsappPhoneNumber}`}><Phone size={17} />{c('phone')}</a><a className="mobile-whatsapp" href={whatsappLink(language === 'fr' ? 'Bonjour MEKABRICKS, je souhaite demander un devis.' : 'Hello MEKABRICKS, I would like to request a quote.')} target="_blank" rel="noreferrer"><WhatsAppIcon size={18} />{c('whatsappQuote')}</a></div>
    </div>
  )
}

function SectionLink({ id, label, active, onNavigate, closeMenu = false }) {
  return <a className={active ? 'nav-link is-active' : 'nav-link'} href={`#${id}`} aria-current={active ? 'location' : undefined} onClick={(event) => { event.preventDefault(); onNavigate(id) }}>{label}</a>
}

function LanguageSwitch({ language, setLanguage, c }) {
  return <div className="language-switch" role="group" aria-label={c('chooseLanguage')}>
    <button type="button" className={language === 'en' ? 'is-active' : ''} aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
    <button type="button" className={language === 'fr' ? 'is-active' : ''} aria-pressed={language === 'fr'} onClick={() => setLanguage('fr')}>FR</button>
  </div>
}

function SectionHeading({ kicker, title, description, headingId }) {
  return <div className="section-heading"><div><p className="eyebrow">{kicker}</p><h2 id={headingId}>{title}</h2></div>{description && <p>{description}</p>}</div>
}

function CategoryCard({ product, index, name, c, onBrowse }) {
  return <article className="category-card">
    <button type="button" className="category-image-button" onClick={onBrowse} aria-label={`${c('browse')}: ${name}`}>
      <ImageWithFallback src={product.image} alt={`${name} · ${c('imagesNote')}`} unavailableLabel={product.items.length ? c('imageUnavailable') : c('noReferencePhotos')} style={{ viewTransitionName: `product-image-${product.id}` }} />
      <span className="category-index">0{index + 1}</span>
      <span className="category-image-action">{c('browse')} <ArrowRight size={15} /></span>
    </button>
    <div className="category-card-copy"><div><h3>{name}</h3><p>{product.items.length ? `${product.items.length} ${c('referencePhotos')} · ${c('detailsToConfirm')}` : c('noReferencePhotos')}</p></div>
      <div className="category-card-actions"><button className="text-action" type="button" onClick={onBrowse}>{c('seeMore')} <ArrowRight size={15} /></button></div>
    </div>
  </article>
}

function CategoryDetail({ product, name, c, headingRef, onBack, onAdd, quoteCount }) {
  const [quantities, setQuantities] = useState({})
  if (!product) return <div className="empty-state"><Blocks size={24} /><p>{c('detailsToConfirm')}</p><button type="button" className="button button-secondary" onClick={onBack}>{c('backToCategories')}</button></div>
  return <div className="category-detail">
    <button className="back-link" type="button" onClick={onBack}><ArrowLeft size={16} />{c('backToCategories')}</button>
    <div className="category-detail-heading"><div><p className="eyebrow">{c('rangeKicker')}</p><h2 ref={headingRef} tabIndex="-1">{name}</h2><p>{c('categoryIntro')}</p></div><span className="detail-count"><ShoppingBasket size={17} />{quoteCount} {c('quoteItems')}</span></div>
    {product.items.length ? <div className="variation-grid">{product.items.map((item, index) => {
      const itemName = item.size || `${c('referencePhoto')} ${index + 1}`
      const quantity = quantities[item.id] || 1
      return <article className="variation-card" key={item.id}>
        <div className="variation-image"><ImageWithFallback src={item.image} alt={`${name} · ${itemName} · ${c('imagesNote')}`} unavailableLabel={c('imageUnavailable')} style={index === 0 && item.image === product.image ? { viewTransitionName: `product-image-${product.id}` } : undefined} /><span>{c('detailsToConfirm')}</span></div>
        <div className="variation-copy"><p className="eyebrow">{name}</p><h3>{itemName}</h3>
          {product.id === 'cement' && <div className="cement-specs"><div><span>{c('cementType')}</span><b>{c('detailsToConfirm')}</b></div><div><span>{c('bagWeight')}</span><b>{c('detailsToConfirm')}</b></div></div>}
          <div className="variation-action-row"><label><span>{c('quantity')}{product.id === 'cement' ? ` · ${c('bagUnit')}` : ''}</span><input type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantities((current) => ({ ...current, [item.id]: Math.max(1, Number(event.target.value) || 1) }))} /></label><button className="button button-primary" type="button" onClick={() => onAdd(product, item, quantity)}><Plus size={16} />{c('addOption')}</button></div>
        </div>
      </article>
    })}</div> : <div className="empty-state"><Blocks size={24} /><p>{c('emptyCategory')}</p></div>}
    <p className="catalog-note"><CircleHelp size={17} />{c('stockNotice')}</p>
  </div>
}

function NumberField({ label, value, setValue, unit, min, step }) {
  const id = `calc-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return <label className="form-field" htmlFor={id}><span>{label}</span><span className="unit-input"><input id={id} type="number" min={min} step={step} value={value} onChange={(event) => setValue(event.target.value)} /><b>{unit}</b></span></label>
}

function ProcessStep({ icon, title, detail }) {
  return <div className="process-step"><span className="process-icon">{icon}</span><div><h3>{title}</h3><p>{detail}</p></div></div>
}

function ImageWithFallback({ src, alt, unavailableLabel, ...props }) {
  const [status, setStatus] = useState('loading')
  const fallbackLabel = unavailableLabel || (document.documentElement.lang === 'fr' ? 'Image indisponible' : 'Image unavailable')
  useEffect(() => setStatus('loading'), [src])
  if (!src || status === 'error') return <span className="image-fallback" role="img" aria-label={alt}><ImageOff size={22} /><span>{fallbackLabel}</span></span>
  return <>
    {status === 'loading' && <span className="image-loading" aria-hidden="true" />}
    <img src={src} alt={alt} loading="lazy" decoding="async" className={status === 'loaded' ? 'is-loaded' : 'is-loading'} onLoad={() => setStatus('loaded')} onError={() => setStatus('error')} {...props} />
  </>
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

function SocialMark({ platform }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true }
  if (platform === 'facebook') return <svg {...common}><path d="M13.7 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5H17V3.2c-.8-.1-1.7-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.3H7.5v3.2h2.8V21h3.4Z" /></svg>
  if (platform === 'instagram') return <svg {...common}><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3.3a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Z" /></svg>
  return <svg {...common}><path d="M5.2 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3.5 9h3.4v11.5H3.5V9Zm5.5 0h3.3v1.6h.1A3.6 3.6 0 0 1 15.7 8c3.5 0 4.1 2.3 4.1 5.3v7.2h-3.4v-6.4c0-1.5 0-3.3-2-3.3s-2.2 1.6-2.2 3.2v6.5H9V9Z" /></svg>
}

export default App
