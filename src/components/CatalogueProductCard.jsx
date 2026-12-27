import { MessageCircle } from 'lucide-react'

export default function CatalogueProductCard({ category, index, item, translate, whatsappHref }) {
  const itemName = `${translate(category.name)} ${index + 1}`

  return (
    <article className="catalogue-card">
      <div className="catalogue-card-image">
        <img alt={itemName} loading="lazy" src={item.image} />
      </div>
      <div className="catalogue-card-copy">
        <h3>{itemName}</h3>
        {item.size && <p>{item.size}</p>}
        <p><strong>{item.price ?? translate('Price on request')}</strong></p>
        <a className="catalogue-whatsapp" href={whatsappHref(category, `${itemName} ${item.size ?? ''}`.trim())} rel="noreferrer" target="_blank">
          <MessageCircle aria-hidden="true" size={16} />
          {translate('Request Price on WhatsApp')}
        </a>
      </div>
    </article>
  )
}
