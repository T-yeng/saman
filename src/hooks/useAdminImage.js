import { useState, useEffect, useCallback } from 'react'

// Global event for cross-component image sync
const listeners = new Set()

function notifyImageChange(key, url) {
  listeners.forEach(fn => fn(key, url))
}

/**
 * Hook that reads admin-uploaded images from localStorage.
 * Falls back to SVG placeholder if no upload exists.
 * Automatically updates when admin uploads new images.
 */
export function useAdminImage(fallbackPath) {
  const key = fallbackPath.includes('avatar') ? 'saman-avatar'
    : fallbackPath.includes('hero') ? 'saman-hero'
    : fallbackPath.includes('about') ? 'saman-about'
    : null

  const getSrc = useCallback(() => {
    if (!key) return fallbackPath
    try {
      const stored = localStorage.getItem(key)
      return stored || fallbackPath
    } catch { return fallbackPath }
  }, [key, fallbackPath])

  const [src, setSrc] = useState(getSrc)

  useEffect(() => {
    const handler = (changedKey, newUrl) => {
      if (changedKey === key) setSrc(newUrl)
    }
    listeners.add(handler)
    return () => listeners.delete(handler)
  }, [key])

  // Re-read on mount (handles page navigation)
  useEffect(() => {
    setSrc(getSrc())
  }, [getSrc])

  return src
}

/**
 * Called by AdminPanel after uploading an image.
 * Updates localStorage + notifies all components.
 */
export function adminImageUploaded(storageKey, dataUrl) {
  localStorage.setItem(storageKey, dataUrl)
  notifyImageChange(storageKey, dataUrl)
}
