import { photos, products } from '../data/content.js'
import SectionHeading from './SectionHeading.jsx'
import ProductCardGrid from './ProductCardGrid.jsx'
import CategoryBrowse from './CategoryBrowse.jsx'
import { withTransition } from '../lib/transition.js'

export default function ProductsSection({ activeCategory, categoryWhatsappUrl, sampleWhatsappUrl, setActiveCategoryId, t }) {
  return (
    <section className="products section-pad" id="products">
      <div className="site-container">
        <SectionHeading
          eyebrow={t('Made for the job')}
          title={t('The right materials make all the difference.')}
          text={t('From the first course to the final finish, find dependable materials for every stage of your build.')}
        />
        {activeCategory ? (
          <CategoryBrowse
            category={activeCategory}
            items={activeCategory.items}
            onBack={() => withTransition(() => setActiveCategoryId(null))}
            translate={t}
            whatsappHref={sampleWhatsappUrl}
          />
        ) : (
          <>
            <ProductCardGrid
              onSeeMore={(id) => withTransition(() => setActiveCategoryId(id))}
              products={products}
              translate={t}
              whatsappHref={categoryWhatsappUrl}
            />
          </>
        )}
      </div>
    </section>
  )
}
