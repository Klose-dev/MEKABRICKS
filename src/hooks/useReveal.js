import { useEffect } from 'react'

const TARGETS = '.section-heading, .intro-grid > div, .about-photo, .about-copy, .process-step, .category-card, .variation-card, .quote-panel, .gallery-tile, .calculator-layout > *, .location-copy, .map-live-wrap, .faq-card, .contact-intro, .contact-form, .footer-quote-inner > *, .footer-main > *'

/** Reveals content once as it scrolls into view, including cards rendered later. */
export function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return undefined

    const seen = new WeakSet()
    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach(({ target }, order) => {
        observer.unobserve(target)
        // Web Animations leaves no classes behind, so hover styles keep working.
        target.style.opacity = ''
        target.animate(
          [{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }],
          { duration: 420, delay: Math.min(order, 3) * 55, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' },
        )
      })
    }, { threshold: 0.12 })

    let scanFrame = 0
    const scan = () => {
      cancelAnimationFrame(scanFrame)
      scanFrame = requestAnimationFrame(() => document.querySelectorAll(TARGETS).forEach((element) => {
        if (seen.has(element)) return
        seen.add(element)
        element.style.opacity = '0'
        observer.observe(element)
      }))
    }

    scan()
    const mutations = new MutationObserver(scan)
    mutations.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      mutations.disconnect()
      cancelAnimationFrame(scanFrame)
      document.querySelectorAll(TARGETS).forEach((element) => { element.style.opacity = '' })
    }
  }, [])
}
