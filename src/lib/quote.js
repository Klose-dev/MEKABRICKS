const QUOTE_ITEMS_KEY = 'mekabricks-quote-items-v1'
const QUOTE_REFERENCE_KEY = 'mekabricks-quote-reference-v1'

const storage = () => {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export const loadQuoteItems = () => {
  try {
    const parsed = JSON.parse(storage()?.getItem(QUOTE_ITEMS_KEY) || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item) => item && typeof item.id === 'string' && typeof item.productId === 'string')
      .map((item) => ({
        id: item.id,
        productId: item.productId,
        variantIndex: Number.isInteger(item.variantIndex) ? item.variantIndex : null,
        quantity: Math.max(1, Number(item.quantity) || 1),
      }))
  } catch {
    return []
  }
}

export const saveQuoteItems = (items) => {
  try {
    if (items.length) storage()?.setItem(QUOTE_ITEMS_KEY, JSON.stringify(items))
    else storage()?.removeItem(QUOTE_ITEMS_KEY)
  } catch {
    // The quote list still works for this visit when storage is unavailable.
  }
}

export const loadQuoteReference = () => {
  try {
    return storage()?.getItem(QUOTE_REFERENCE_KEY) || null
  } catch {
    return null
  }
}

export const saveQuoteReference = (reference) => {
  try {
    if (reference) storage()?.setItem(QUOTE_REFERENCE_KEY, reference)
    else storage()?.removeItem(QUOTE_REFERENCE_KEY)
  } catch {
    // The quote reference is optional when storage is unavailable.
  }
}

export const createQuoteReference = (date = new Date()) => {
  const day = date.toISOString().slice(0, 10).replaceAll('-', '')
  const random = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0')
  return `MK-${day}-${random}`
}

export const copyText = async (text) => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to the legacy selection method.
    }
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    textarea.remove()
    return copied
  } catch {
    return false
  }
}

export const downloadTextFile = (fileName, text) => {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
