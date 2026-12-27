import { whatsappLink } from '../data/content.js'
import { MessageCircle, Ruler, Zap } from 'lucide-react'
import ButtonLink from './ButtonLink.jsx'

export default function CalculatorSection({ blockSize, estimate, height, length, numberLocale, openings, setBlockSize, setHeight, setLength, setOpenings, setWaste, t, waste }) {
  return (
    <section className="calculator section-pad" id="calculator">
      <div className="site-container">
        <div className="calculator-panel">
          <div className="calculator-intro">
            <p className="section-eyebrow">{t('A better place to start')}</p>
            <h2>{t('Get a quick')}<br />{t('block estimate.')}</h2>
            <p>{t('Enter your wall measurements for a rough block count. We’ll help you confirm the details before you order.')}</p>
            <div className="calculator-note"><Ruler size={17} /> {t('Planning estimate only — final quantities may vary.')}</div>
          </div>
          <form className="calculator-form" onSubmit={(event) => event.preventDefault()}>
            <div className="form-heading"><span><Ruler size={16} /> {t('Wall calculator')}</span><span>{t('METRIC UNITS')}</span></div>
            <div className="form-fields">
              <label>
                {t('Wall length')}
                <span className="input-with-unit"><input aria-label={t('Wall length in metres')} min="0" onChange={(event) => setLength(event.target.value)} step="0.1" type="number" value={length} /><span>m</span></span>
              </label>
              <label>
                {t('Wall height')}
                <span className="input-with-unit"><input aria-label={t('Wall height in metres')} min="0" onChange={(event) => setHeight(event.target.value)} step="0.1" type="number" value={height} /><span>m</span></span>
              </label>
              <label>
                {t('Openings (doors & windows)')}
                <span className="input-with-unit"><input aria-label={t('Openings area in square metres')} min="0" onChange={(event) => setOpenings(event.target.value)} step="0.1" type="number" value={openings} /><span>m²</span></span>
              </label>
              <label>
                {t('Block size')}
                <select aria-label={t('Block size')} onChange={(event) => setBlockSize(event.target.value)} value={blockSize}>
                  <option>40 × 20 cm</option>
                  <option>40 × 15 cm</option>
                </select>
              </label>
              <label className="waste-field">
                {t('Waste allowance')}
                <span className="input-with-unit"><input aria-label={t('Waste allowance percentage')} max="30" min="0" onChange={(event) => setWaste(event.target.value)} step="1" type="number" value={waste} /><span>%</span></span>
              </label>
            </div>
          </form>
          <div className="estimate-card" aria-live="polite">
            <div className="estimate-title"><span><Zap size={17} /> {t('Your estimate')}</span><span className="live-dot">{t('Updates live')}</span></div>
            <div className="estimate-row"><span>{t('Gross wall area')}</span><strong>{estimate.wallArea.toLocaleString(numberLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m²</strong></div>
            <div className="estimate-row"><span>{t('Net wall area')}</span><strong>{estimate.netArea.toLocaleString(numberLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m²</strong></div>
            <div className="estimate-total">
              <span>{t('Estimated blocks needed')}</span>
              <strong>{estimate.count.toLocaleString(numberLocale)} <small>{t('blocks')}</small></strong>
            </div>
            <ButtonLink href={whatsappLink(`${t('Hello, I’d like a quotation for')} ${estimate.count} ${t('blocks')} (${blockSize}).`)}><MessageCircle size={16} /> {t('Request a confirmed quote')}</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}
