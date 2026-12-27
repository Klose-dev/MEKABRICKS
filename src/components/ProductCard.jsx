import { ArrowRight, MessageCircle } from 'lucide-react'

export default function ProductCard({ product, index, translate, onSeeMore, whatsappHref }) {
  return (
    <article className="product-card">
      <button
        aria-label={`${translate('See More')}: ${translate(product.name)}`}
        className={`product-image product-image-${product.imageFit}`}
        onClick={() => onSeeMore(product.id)}
        type="button"
      >
        <img alt={translate(product.alt)} loading="lazy" src={product.image} />
        <span className="product-number">
          <strong>0{index + 1}</strong><span>{translate('PRODUCT')}</span>
        </span>
        <span aria-hidden="true" className="product-plus"><ArrowRight size={17} /></span>
      </button>
      <div className="product-info">
        <h3>{translate(product.name)}</h3>
        <p>{translate(product.detail)}</p>
        <div className="product-actions">
          <button className="product-see-more" onClick={() => onSeeMore(product.id)} type="button">
            {translate('See More')} <ArrowRight aria-hidden="true" size={15} />
          </button>
          <a className="product-whatsapp" href={whatsappHref} rel="noreferrer" target="_blank">
            <MessageCircle aria-hidden="true" size={15} />
            {translate('WhatsApp quote')}
          </a>
        </div>
      </div>
    </article>
  )
}
