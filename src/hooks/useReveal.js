import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const TARGETS = '.section-heading, .intro-grid > div, .about-photo, .about-copy, .process-step, .category-card, .variation-card, .quote-panel, .gallery-tile, .video-card, .calculator-layout > *, .location-copy, .map-live-wrap, .faq-card, .feedback-intro, .feedback-form, .feedback-score, .contact-intro, .contact-form, .footer-quote-inner > *, .footer-main > *'
const SECTION_TARGETS = '.intro-section, .about-section, .catalog-section, .gallery-section, .video-section, .calculator-section, .location-section, .faq-section, .feedback-section, .contact-section, .footer-quote-band'

/** Cinematic scroll reveals inspired by dithering/scroll hero transitions. */
export function useReveal() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      // Section-to-section cinematic entrance.
      gsap.utils.toArray(SECTION_TARGETS).forEach((section) => {
        if (section.dataset.revealBound === '1') return
        section.dataset.revealBound = '1'
        gsap.fromTo(
          section,
          { autoAlpha: 0.72, y: 48, scale: 0.985, filter: 'blur(10px)' },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            filter: 'blur(0px)',
            ease: 'power3.out',
            duration: 1,
            scrollTrigger: {
              trigger: section,
              start: 'top 88%',
              end: 'top 35%',
              scrub: 0.8,
            },
          },
        )
      })

      // Inner elements reveal with stagger as sections come in.
      const seen = new WeakSet()
      const revealElements = () => {
        document.querySelectorAll(TARGETS).forEach((element) => {
          if (seen.has(element)) return
          seen.add(element)
          gsap.fromTo(
            element,
            { autoAlpha: 0, y: 34, scale: 0.985, filter: 'blur(8px)' },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: element,
                start: 'top 90%',
                toggleActions: 'play none none reverse',
              },
            },
          )
        })
      }

      revealElements()
      const mutations = new MutationObserver(revealElements)
      mutations.observe(document.body, { childList: true, subtree: true })

      return () => mutations.disconnect()
    })

    return () => ctx.revert()
  }, [])
}
