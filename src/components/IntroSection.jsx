import { ArrowRight } from 'lucide-react'
import { photos, benefits } from '../data/content.js'

export default function IntroSection({ t }) {
  return (
    <section className="intro section-pad" id="about">
      <div className="site-container">
        <div className="intro-main">
          <div className="intro-image-wrap">
            <img src={photos.about} alt={t('Patterned concrete pavers stacked at the Mekabricks yard')} />
            <div className="image-caption"><span className="caption-dot" />{t('Made for the work ahead')}</div>
            <div className="intro-image-index">01 <span>/</span> {t('MADE IN CAMEROON')}</div>
          </div>
          <div className="intro-copy">
            <p className="section-eyebrow">{t('The Mekabricks difference')}</p>
            <h2>{t('Good work starts')}<br />{t('with good materials.')}</h2>
            <p>{t('Mekabricks supplies concrete blocks, paving stones and essential building materials for projects across Cameroon. We make quality the first step — so every step that follows has something solid to stand on.')}</p>
            <a className="text-link" href="#visit">{t('Get to know us')} <ArrowRight size={16} /></a>
          </div>
        </div>
        <div className="benefit-row">
          {benefits.map(({ icon: Icon, title, text }) => (
            <div className="benefit" key={title}>
              <div className="benefit-icon"><Icon size={20} strokeWidth={1.8} /></div>
              <div><h3>{t(title)}</h3><p>{t(text)}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
