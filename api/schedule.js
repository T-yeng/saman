export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.json({
    upcoming: [
      { date: '2026-07-12', day: '周六', time: '20:00', title: '个播 · 唱歌唠嗑', type: 'live' },
      { date: '2026-07-15', day: '周二', time: '19:00', title: '凌音阁排档', type: 'schedule' },
      { date: '2026-07-20', day: '周日', time: '14:00', title: '品牌联动直播', type: 'event' },
    ],
    past: []
  })
}
