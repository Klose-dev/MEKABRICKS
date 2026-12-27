import { ArrowRight } from 'lucide-react'

export default function ButtonLink({ href, children, secondary = false, className = '' }) {
  return (
    <a
      className={`button-link ${secondary ? 'button-link-secondary' : ''} ${className}`}
      href={href}
    >
      {children}
      <ArrowRight aria-hidden="true" size={16} strokeWidth={2.4} />
    </a>
  )
}
