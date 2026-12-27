const CONSENT_KEY = 'mekabricks-analytics-consent'
const measurementId = (import.meta.env?.VITE_GA_MEASUREMENT_ID || '').trim()

export const analyticsConfigured = Boolean(measurementId)

let loaded = false

const readConsent = () => {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

export const getAnalyticsConsent = readConsent

const loadAnalytics = () => {
  if (!analyticsConfigured || loaded || typeof document === 'undefined') return
  loaded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = window.gtag || function gtag(...args) { window.dataLayer.push(args) }
  window.gtag('js', new Date())
  window.gtag('config', measurementId, { anonymize_ip: true })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(script)
}

export const setAnalyticsConsent = (value) => {
  try {
    if (value === 'granted' || value === 'denied') window.localStorage.setItem(CONSENT_KEY, value)
    else window.localStorage.removeItem(CONSENT_KEY)
  } catch {
    // Consent choice still applies for this visit when storage is unavailable.
  }
  if (value === 'granted') loadAnalytics()
  else if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' })
}

export const initAnalytics = () => {
  if (readConsent() === 'granted') loadAnalytics()
}

export const trackEvent = (name, params = {}) => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new window.CustomEvent('mekabricks:analytics', { detail: { name, params } }))
  if (analyticsConfigured && readConsent() === 'granted' && window.gtag) {
    window.gtag('event', name, params)
  }
}
