import { ArrowLeft } from 'lucide-react'
import { products } from '../data/content.js'
import CatalogueProductCard from './CatalogueProductCard.jsx'

export default function CategoryBrowse({ category, items, onBack, translate, whatsappHref }) {
  return (
    <div className="category-browse">
      <button className="catalogue-back" onClick={onBack} type="button">
        <ArrowLeft aria-hidden="true" size={16} />
        {translate('Back to Products')}
      </button>

      <div className="category-browse-heading">
        <h3>{translate(category.name)}</h3>
      </div>

      <div className="catalogue-grid">
        {items.map((item, index) => (
          <CatalogueProductCard category={category} index={index} item={item} key={item.id} translate={translate} whatsappHref={whatsappHref} />
        ))}
      </div>
    </div>
  )
}
