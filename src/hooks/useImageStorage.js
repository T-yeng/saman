/**
 * Safe image storage with auto-resize and quota management.
 */
const MAX_DIM = 400 // max width/height for stored images

/**
 * Compresses an image via canvas resize. Returns a smaller data URL.
 */
export function compressImage(file, maxDim = MAX_DIM) {
  return new Promise((resolve, reject) => {
    if (!file.type?.startsWith('image/')) {
      // Not an image — read as-is
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
      return
    }

    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      let { width, height } = img
      // Scale down if needed
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height)
        width = Math.round(width * ratio)
        height = Math.round(height * ratio)
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, width, height)
      // Use JPEG for photos, PNG for transparency
      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
      const quality = mime === 'image/jpeg' ? 0.75 : undefined
      resolve(canvas.toDataURL(mime, quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image load failed')) }
    img.src = url
  })
}

/**
 * Safely set localStorage with quota fallback. Returns { ok, error }.
 */
export function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, value)
    return { ok: true }
  } catch (e) {
    if (e.name === 'QuotaExceededError' || e.code === 22) {
      // Try clearing old data
      const keys = Object.keys(localStorage).filter(k => k.startsWith('saman-'))
      // Remove largest items first
      keys.sort((a, b) => (localStorage.getItem(b)?.length || 0) - (localStorage.getItem(a)?.length || 0))
      for (const k of keys.slice(0, 3)) {
        if (!k.includes('liked') && !k.includes('schedule') && !k.includes('admin-auth')) {
          localStorage.removeItem(k)
        }
      }
      try {
        localStorage.setItem(key, value)
        return { ok: true }
      } catch {
        return { ok: false, error: '存储空间不足，请清理旧数据' }
      }
    }
    return { ok: false, error: e.message }
  }
}

/**
 * Estimate remaining localStorage space in KB.
 */
export function getStorageRemaining() {
  let used = 0
  for (let i = 0; i < localStorage.length; i++) {
    used += localStorage.getItem(localStorage.key(i))?.length || 0
  }
  return Math.max(0, Math.floor((5242880 - used) / 1024)) // 5MB quota estimate
}
