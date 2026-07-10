export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.json({
    onlineCount: Math.floor(800 + Math.random() * 600),
    totalFans: 270000,
    totalWorks: 278,
  })
}
