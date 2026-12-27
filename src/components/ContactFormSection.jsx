import { ArrowRight, MessageCircle } from 'lucide-react'
import { products } from '../data/content.js'

export default function ContactFormSection({ handleContactSubmit, t }) {
  return (
    <section className="contact-form-section section-pad" id="contact">
      <div className="site-container contact-form-layout">
        <div className="contact-form-copy">
          <p className="section-eyebrow">{t('Contact')}</p>
          <h2 id="contact-form-title">{t('Tell us what you need.')}</h2>
          <p>{t('Share your name, location and project details. WhatsApp will open with a message addressed to Mekabricks.')}</p>
        </div>
        <form
          aria-labelledby="contact-form-title"
          className="customer-contact-form"
          onSubmit={handleContactSubmit}
        >
          <label htmlFor="contact-name">
            {t('Your name')}
            <input
              autoComplete="name"
              id="contact-name"
              maxLength={100}
              name="name"
              placeholder={t('For example, Alex M.')}
              required
            />
          </label>
          <label htmlFor="contact-location">
            {t('Your location')}
            <input
              autoComplete="address-level2"
              id="contact-location"
              maxLength={120}
              name="location"
              placeholder={t('For example, Douala, Cameroon')}
              required
            />
          </label>
          <label className="contact-message-field" htmlFor="contact-message">
            {t('Your message')}
            <textarea
              id="contact-message"
              maxLength={2000}
              name="message"
              placeholder={t('Tell us about the products or project you have in mind.')}
              required
              rows={5}
            />
          </label>
          <button className="contact-form-submit" type="submit">
            <MessageCircle aria-hidden="true" size={17} />
            {t('Send via WhatsApp')}
            <ArrowRight aria-hidden="true" size={16} />
          </button>
          <p className="contact-form-note">{t('WhatsApp will open with your message ready to review and send.')}</p>
        </form>
      </div>
    </section>
  )
}
