import { useEffect, useRef, useState } from 'react'
import { products } from '../data/content.js'
import ProductCard from './ProductCard.jsx'
import ProductCardsSkeleton from './ProductCardsSkeleton.jsx'

export default function ProductCardGrid({ products, translate, onSeeMore, whatsappHref }) {
  const gridRef = useRef(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isActive = true
    const preloadImages = () => {
      const imageLoads = products.map((product) => new Promise((resolve) => {
        const productImage = new window.Image()
        productImage.onload = resolve
        productImage.onerror = resolve
        productImage.src = product.image
      }))

      Promise.all(imageLoads).then(() => {
        if (isActive) setIsLoading(false)
      })
    }

    const grid = gridRef.current
    if (!grid || !('IntersectionObserver' in window)) {
      preloadImages()
      return () => {
        isActive = false
      }
    }

    const observer = new window.IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect()
        preloadImages()
      }
    }, { rootMargin: '300px 0px' })

    observer.observe(grid)

    return () => {
      isActive = false
      observer.disconnect()
    }
  }, [products])

  return (
    <div
      aria-busy={isLoading}
      aria-label={isLoading ? translate('Loading products') : undefined}
      className={`product-grid${isLoading ? ' product-grid-skeleton' : ''}`}
      ref={gridRef}
      role={isLoading ? 'status' : undefined}
    >
      {isLoading ? (
        <ProductCardsSkeleton count={products.length} />
      ) : (
        products.map((product, index) => (
          <ProductCard
            index={index}
            key={product.id}
            onSeeMore={onSeeMore}
            product={product}
            translate={translate}
            whatsappHref={whatsappHref(product.name)}
          />
        ))
      )}
    </div>
  )
}
