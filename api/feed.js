// Serverless function for /api/feed
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')

  const { platform = 'all', limit = 20, page = 1 } = req.query

  // Static feed data (B站 API requires auth in production)
  const items = [
    { id: 'bv_1', platform: 'bilibili', type: 'video', title: '【听潮阁•凌音】T.萨满 最新个播唱歌', url: 'https://www.bilibili.com/', publishedAt: new Date(Date.now() - 86400000).toISOString(), stats: { views: 12000 } },
    { id: 'bv_2', platform: 'douyin', type: 'live', title: '昨晚个播回放：Q版小电人纯享版', url: 'https://www.douyin.com/', publishedAt: new Date(Date.now() - 172800000).toISOString(), stats: { views: 85000 } },
    { id: 'bv_3', platform: 'weibo', type: 'post', title: '听潮阁三周年演唱会官宣！萨满确认参演', url: 'https://weibo.com/', publishedAt: new Date(Date.now() - 259200000).toISOString(), stats: {} },
    { id: 'bv_4', platform: 'bilibili', type: 'video', title: 'T.萨满《达尔文》｜敲好听的船新版本', url: 'https://www.bilibili.com/', publishedAt: new Date(Date.now() - 345600000).toISOString(), stats: { views: 21000 } },
    { id: 'bv_5', platform: 'douyin', type: 'music', title: '新歌《做个好梦》片段抢先听', url: 'https://www.douyin.com/', publishedAt: new Date(Date.now() - 432000000).toISOString(), stats: { views: 150000 } },
    { id: 'bv_6', platform: 'bilibili', type: 'video', title: 'T.萨满《暴雨》绝绝子翻唱', url: 'https://www.bilibili.com/', publishedAt: new Date(Date.now() - 518400000).toISOString(), stats: { views: 18000 } },
    { id: 'bv_7', platform: 'douyin', type: 'video', title: '呼吸麦专场｜让满天星都睡不着的低音', url: 'https://www.douyin.com/', publishedAt: new Date(Date.now() - 604800000).toISOString(), stats: { views: 220000 } },
    { id: 'bv_8', platform: 'weibo', type: 'post', title: '萨满登央视《开播吧！国潮》精彩回顾', url: 'https://weibo.com/', publishedAt: new Date(Date.now() - 691200000).toISOString(), stats: {} },
  ]

  let filtered = platform === 'all' ? items : items.filter(i => i.platform === platform)
  const start = (page - 1) * limit
  const paged = filtered.slice(start, start + parseInt(limit))

  res.json({ items: paged, total: filtered.length, hasMore: start + parseInt(limit) < filtered.length })
}
