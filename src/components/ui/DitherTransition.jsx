import { useId } from 'react'

const WAVE_PATH = 'M-200 -60H1480V250C1380 215 1150 200 1040 250C960 290 940 330 860 350C700 395 560 400 420 360C280 320 120 300 -200 340Z'
const FOAM_PATH = 'M-200 -60H1480V282C1380 247 1150 232 1040 282C960 322 940 362 860 382C700 427 560 432 420 392C280 352 120 332 -200 372Z'
const SOLID_PATH = 'M-200 -60H1480V140C1380 105 1150 90 1040 140C960 180 940 220 860 240C700 285 560 290 420 250C280 210 120 190 -200 230Z'

export default function DitherTransition({ className = '', flip = false }) {
  const uid = useId().replace(/:/g, '')
  const seaId = `dt-sea-${uid}`
  const dotsId = `dt-dots-${uid}`
  const ditherId = `dt-dither-${uid}`
  const softId = `dt-soft-${uid}`
  const gridId = `dt-grid-${uid}`
  const seaMaskId = `dt-sea-mask-${uid}`
  const foamMaskId = `dt-foam-mask-${uid}`

  return (
    <div className={`dither-transition relative -my-0.5 h-[84px] overflow-hidden bg-paper pointer-events-none${flip ? ' is-flip' : ''} ${className}`.trim()} aria-hidden="true">
      <svg className="dither-transition-svg" viewBox="0 0 1280 320" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id={seaId} x1="0" y1="0" x2="0" y2="320" gradientUnits="userSpaceOnUse">
            <stop className="dt-deep" offset="0" />
            <stop className="dt-mid" offset=".55" />
            <stop className="dt-pale" offset="1" />
          </linearGradient>
          <pattern id={dotsId} width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="3.6" height="3.6" fill="#fff" />
          </pattern>
          <filter id={ditherId} x="-10%" y="-20%" width="120%" height="180%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="18" result="blur" />
            <feTurbulence type="fractalNoise" baseFrequency="0.21" numOctaves="1" seed="11" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.7 0 0 0 -0.35" result="grain" />
            <feComposite in="blur" in2="grain" operator="arithmetic" k1="0" k2="1" k3="1" k4="-1" result="sum" />
            <feComponentTransfer in="sum">
              <feFuncA type="linear" slope="45" intercept="0" />
            </feComponentTransfer>
          </filter>
          <filter id={softId} x="-10%" y="-20%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <mask id={gridId} maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="420">
            <rect width="1280" height="420" fill={`url(#${dotsId})`} />
          </mask>
          <mask id={seaMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="420" style={{ maskType: 'alpha' }}>
            <g mask={`url(#${gridId})`}>
              <path filter={`url(#${ditherId})`} fill="#fff" d={WAVE_PATH} />
            </g>
          </mask>
          <mask id={foamMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="420" style={{ maskType: 'alpha' }}>
            <g mask={`url(#${gridId})`}>
              <path filter={`url(#${ditherId})`} fill="#fff" d={FOAM_PATH} />
            </g>
          </mask>
        </defs>
        <g transform="translate(0 40)">
          <rect className="dt-foam dt-tide dt-tide-slow" width="1280" height="420" mask={`url(#${foamMaskId})`} />
          <rect className="dt-tide" width="1280" height="420" fill={`url(#${seaId})`} mask={`url(#${seaMaskId})`} />
          <path className="dt-tide" filter={`url(#${softId})`} fill={`url(#${seaId})`} d={SOLID_PATH} />
        </g>
      </svg>
    </div>
  )
}
