import { ArrowDownRight, Check, ChevronDown, MessageCircle } from 'lucide-react'
import { heroSlides, products } from '../data/content.js'
import ButtonLink from './ButtonLink.jsx'

export default function HeroSection({ heroSlide, t }) {
  return (
    <section className="hero" id="home">
      <div aria-hidden="true" className="hero-slideshow">
        {heroSlides.map((slide, index) => (
          <img
            className={`hero-photo ${heroSlide === index ? 'hero-photo-active' : ''}`}
            decoding="async"
            key={slide.src}
            alt=""
            src={slide.src}
            srcSet={slide.srcSet}
            sizes="(max-width: 720px) 100vw, 70vw"
          />
        ))}
      </div>
      <div className="hero-shade" />
      <div className="site-container hero-content">
        <div className="hero-copy">
            <p className="hero-kicker"><span /> {t('Building Cameroon, one block at a time')}</p>
            <h1>{t('Strong foundations.')}<br /><span>{t('Quality blocks.')}</span><br />{t('Lasting structures.')}</h1>
          <p className="hero-description">
              {t('Concrete blocks and building materials made for the homes, businesses and communities of tomorrow.')}
          </p>
          <div className="hero-actions">
              <ButtonLink href="#products">{t('Explore products')}</ButtonLink>
              <ButtonLink href="#contact" secondary><MessageCircle size={16} /> {t('Get a quote')}</ButtonLink>
          </div>
          <div className="hero-proof">
              <span><Check size={14} /> {t('Built for Cameroon')}</span>
              <span><Check size={14} /> {t('Quality materials')}</span>
              <span><Check size={14} /> {t('Delivery available')}</span>
          </div>
        </div>
        <div className="hero-stamp" aria-hidden="true">
            <span>{t('MADE FOR')}</span>
            <strong>{t('THE LONG HAUL')}</strong>
          <ArrowDownRight size={25} />
        </div>
      </div>
        <a href="#about" className="hero-scroll" aria-label={t('Scroll to about Mekabricks')}>
          <span>{t('Scroll to explore')}</span><ChevronDown size={15} />
      </a>
    </section>
  )
}
