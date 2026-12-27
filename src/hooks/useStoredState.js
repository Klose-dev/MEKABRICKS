import { useEffect, useState } from 'react'

/** State that survives reloads; falls back to the initial value if storage is blocked. */
export function useStoredState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(key) ?? initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, value)
    } catch {
      // Storage is optional.
    }
  }, [key, value])

  return [value, setValue]
}
