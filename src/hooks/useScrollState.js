import { useEffect, useState } from 'react'

/** Page scroll progress (0–1) and whether the header should condense. */
export function useScrollState() {
  const [state, setState] = useState({ scrolled: false, progress: 0 })

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setState({ scrolled: window.scrollY > 24, progress: max > 0 ? window.scrollY / max : 0 })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return state
}
