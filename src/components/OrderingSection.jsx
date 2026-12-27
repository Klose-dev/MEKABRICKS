import { steps } from '../data/content.js'
import SectionHeading from './SectionHeading.jsx'

export default function OrderingSection({ t }) {
  return (
    <section className="ordering section-pad">
      <div className="site-container">
        <div className="ordering-heading">
          <SectionHeading eyebrow={t('Straightforward from the start')} title={t('Four steps to your site.')} />
          <p>{t('From choosing what you need to getting it where it needs to be — here’s how we work together.')}</p>
        </div>
        <div className="steps-grid">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <article className="step" key={title}>
              <div className="step-marker"><span>0{index + 1}</span><Icon size={18} /></div>
              <h3>{t(title)}</h3>
              <p>{t(text)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
