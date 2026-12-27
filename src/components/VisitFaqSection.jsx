import { Clock, MapPin, Phone } from 'lucide-react'
import { business, whatsappPhoneNumber } from '../data/content.js'

const questions = [
  ['Where do you deliver?', 'We serve Yaoundé, Douala and projects beyond. Send us your site location to confirm.'],
  ['Is there a minimum order?', 'Tell us the product and quantity you need and we will confirm on WhatsApp.'],
  ['How do I pay?', 'Payment options are confirmed with your quotation.'],
  ['How long does an order take?', 'It depends on quantity and location. Ask for a date with your quote.'],
]

export default function VisitFaqSection({ t }) {
  return (
    <section className="visit section-pad" id="visit">
      <div className="site-container visit-grid">
        <div>
          <h2>{t('Visit or call us')}</h2>
          <p><MapPin size={18} /> {business.address || t('Yaoundé · Douala · Cameroon')}</p>
          {business.hours && <p><Clock size={18} /> {business.hours}</p>}
          <p><Phone size={18} /> <a href={`tel:+${whatsappPhoneNumber}`}>+237 658 622 178</a></p>
          {business.address && (
            <iframe className="visit-map" loading="lazy" title={t('Map')} src={`https://maps.google.com/maps?q=${encodeURIComponent(business.address)}&output=embed`} />
          )}
        </div>
        <div id="faq">
          <h2>{t('Common questions')}</h2>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{t(question)}</summary>
              <p>{t(answer)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
