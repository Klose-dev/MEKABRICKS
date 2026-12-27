import { galleryImages } from '../data/content.js'
import SectionHeading from './SectionHeading.jsx'
import ButtonLink from './ButtonLink.jsx'

export default function GallerySection({ t }) {
  return (
    <section className="gallery section-pad" id="gallery">
      <div className="site-container">
        <div className="gallery-heading">
          <SectionHeading
            eyebrow={t('A closer look')}
            title={t('The work behind the work.')}
            text={t('Concrete blocks and paving materials for construction projects.')}
          />
          <ButtonLink href="#contact" secondary>{t('Visit our yard')}</ButtonLink>
        </div>
        <div className="gallery-grid">
          {galleryImages.map(({ name, src }, index) => (
            <figure className={`gallery-image gallery-image-${index + 1}`} key={name}>
              <img alt={t(name)} loading="lazy" src={src} />
              <figcaption><span>0{index + 1}</span>{t(name)}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
