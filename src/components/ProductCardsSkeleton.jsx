import { Skeleton } from './ui/skeleton.jsx'

export default function ProductCardsSkeleton({ count }) {
  return Array.from({ length: count }, (_, index) => (
    <article aria-hidden="true" className="product-card product-skeleton-card" key={index}>
      <Skeleton className="product-skeleton-image" />
      <div className="product-info product-skeleton-info">
        <Skeleton className="product-skeleton-title" />
        <div className="product-skeleton-description">
          <Skeleton className="product-skeleton-line" />
          <Skeleton className="product-skeleton-line product-skeleton-line-short" />
        </div>
        <div className="product-actions">
          <Skeleton className="product-skeleton-button" />
          <Skeleton className="product-skeleton-button" />
        </div>
      </div>
    </article>
  ))
}
