// Simple in-memory cache
const store = new Map()

function getCache(key) {
  const entry = store.get(key)
  if (!entry) return null
  if (entry.expires && entry.expires < Date.now()) {
    store.delete(key)
    return null
  }
  return entry.data
}

function setCache(key, data, ttlMs = 10 * 60 * 1000) {
  store.set(key, { data, expires: Date.now() + ttlMs })
}

function clearCache() {
  store.clear()
}

module.exports = { getCache, setCache, clearCache }
