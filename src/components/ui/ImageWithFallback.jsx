import { useEffect, useState } from 'react'
import { ImageOff } from 'lucide-react'

function ImageWithFallback({ src, imageData, alt, unavailableLabel, sizes = '100vw', loading = 'lazy', ...props }) {
  const [status, setStatus] = useState('loading')
  const [useOriginal, setUseOriginal] = useState(false)
  const fallbackLabel = unavailableLabel || (document.documentElement.lang === 'fr' ? 'Image indisponible' : 'Image unavailable')
  useEffect(() => {
    setStatus('loading')
    setUseOriginal(false)
  }, [src])
  if (!src || status === 'error') return <span className="image-fallback flex min-h-[130px] w-full flex-col items-center justify-center gap-2 bg-surface-3 p-3.5 text-center text-[10px] text-muted" role="img" aria-label={alt}><ImageOff size={22} /><span>{fallbackLabel}</span></span>
  const responsive = imageData?.srcSet && !useOriginal ? imageData : null
  return <>
    {status === 'loading' && <span className="image-loading absolute inset-0 z-0 block" aria-hidden="true" />}
    <img
      src={src}
      srcSet={responsive?.srcSet}
      sizes={responsive ? sizes : undefined}
      width={imageData?.width}
      height={imageData?.height}
      alt={alt}
      loading={loading}
      decoding="async"
      className={status === 'loaded' ? 'is-loaded' : 'is-loading'}
      onLoad={() => setStatus('loaded')}
      onError={() => {
        if (responsive) setUseOriginal(true)
        else setStatus('error')
      }}
      {...props}
    />
  </>
}

export default ImageWithFallback
