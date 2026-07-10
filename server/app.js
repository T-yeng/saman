const express = require('express')
const cors = require('cors')
const cron = require('node-cron')
const { fetchAllFeeds } = require('./services/fetcher')
const { getCache, setCache } = require('./services/cache')

const app = express()
const PORT = 3001

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

// ── API Routes ──

// GET /api/feed — aggregated content from all platforms
app.get('/api/feed', async (req, res) => {
  const { platform = 'all', limit = 20, page = 1 } = req.query
  let items = getCache('feed') || []

  if (platform !== 'all') {
    items = items.filter(i => i.platform === platform)
  }

  const start = (page - 1) * limit
  const paged = items.slice(start, start + parseInt(limit))

  res.json({
    items: paged,
    total: items.length,
    hasMore: start + parseInt(limit) < items.length
  })
})

// GET /api/schedule — upcoming events
app.get('/api/schedule', (req, res) => {
  const schedule = getCache('schedule') || require('./data/schedule-fallback.json')
  res.json(schedule)
})

// GET /api/stats — basic stats
app.get('/api/stats', (req, res) => {
  res.json({
    onlineCount: Math.floor(800 + Math.random() * 600),
    totalFans: 270000,
    totalWorks: 278
  })
})

// ── Content Fetching ──

async function refreshFeeds() {
  try {
    console.log('[fetcher] Refreshing content feeds...')
    const items = await fetchAllFeeds()
    setCache('feed', items)
    console.log(`[fetcher] Cached ${items.length} items`)
  } catch (err) {
    console.error('[fetcher] Error:', err.message)
  }
}

// Initial fetch on startup
refreshFeeds()

// Cron: every 5 minutes
cron.schedule('*/5 * * * *', refreshFeeds)

app.listen(PORT, () => {
  console.log(`⭐ 星轨 API running on http://localhost:${PORT}`)
})
