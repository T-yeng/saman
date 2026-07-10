const axios = require('axios')

/**
 * Fetches content from all platforms.
 * B站 uses official API; 微博/抖音 content is currently mock data.
 * In production, use RSSHub or third-party aggregation services.
 */
async function fetchAllFeeds() {
  const items = []

  // Try B站 API
  try {
    // T.萨满 B站相关视频 via search API (public, no auth needed)
    const resp = await axios.get('https://api.bilibili.com/x/web-interface/search/type', {
      params: {
        search_type: 'video',
        keyword: 'T.萨满 听潮阁',
        order: 'pubdate',
        page: 1
      },
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.bilibili.com/'
      },
      timeout: 5000
    })

    if (resp.data?.data?.result) {
      resp.data.data.result.forEach(v => {
        items.push({
          id: `bv_${v.bvid || v.id}`,
          platform: 'bilibili',
          type: 'video',
          title: v.title?.replace(/<[^>]+>/g, '') || '',
          description: v.description || '',
          thumbnail: v.pic || '',
          url: `https://www.bilibili.com/video/${v.bvid}`,
          publishedAt: new Date(v.pubdate * 1000).toISOString(),
          author: v.author,
          stats: { views: v.play || 0, likes: 0 }
        })
      })
    }
  } catch (err) {
    console.error('[fetcher] B站 API failed:', err.message)
  }

  // Mock 抖音 content (no public API available)
  const mockDouyin = getMockDouyinFeed()
  items.push(...mockDouyin)

  // Mock 微博 content
  const mockWeibo = getMockWeiboFeed()
  items.push(...mockWeibo)

  // Sort by date descending
  items.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))

  return items
}

function getMockDouyinFeed() {
  const now = Date.now()
  return [
    {
      id: 'dy_001', platform: 'douyin', type: 'live',
      title: '昨晚个播回放：Q版小电人纯享版',
      url: 'https://www.douyin.com/user/T.萨满.sm',
      thumbnail: '', publishedAt: new Date(now - 86400000).toISOString(),
      stats: { views: 85000 }
    },
    {
      id: 'dy_002', platform: 'douyin', type: 'music',
      title: '新歌《做个好梦》片段抢先听',
      url: 'https://www.douyin.com/user/T.萨满.sm',
      thumbnail: '', publishedAt: new Date(now - 345600000).toISOString(),
      stats: { views: 150000 }
    },
    {
      id: 'dy_003', platform: 'douyin', type: 'video',
      title: '呼吸麦专场｜让满天星都睡不着的低音',
      url: 'https://www.douyin.com/user/T.萨满.sm',
      thumbnail: '', publishedAt: new Date(now - 604800000).toISOString(),
      stats: { views: 220000 }
    }
  ]
}

function getMockWeiboFeed() {
  const now = Date.now()
  return [
    {
      id: 'wb_001', platform: 'weibo', type: 'post',
      title: '听潮阁三周年演唱会官宣！萨满确认参演',
      url: 'https://weibo.com/u/7881886946',
      thumbnail: '', publishedAt: new Date(now - 172800000).toISOString(),
      stats: {}
    },
    {
      id: 'wb_002', platform: 'weibo', type: 'post',
      title: '萨满登央视《开播吧！国潮》精彩回顾',
      url: 'https://weibo.com/u/7881886946',
      thumbnail: '', publishedAt: new Date(now - 432000000).toISOString(),
      stats: {}
    }
  ]
}

module.exports = { fetchAllFeeds }
