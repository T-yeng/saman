import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

const tabs = [
  { key: 'all', label: '全部', icon: '✦' },
  { key: 'douyin', label: '抖音', icon: '🎵', color: 'var(--color-douyin)' },
  { key: 'bilibili', label: 'B站', icon: '📺', color: 'var(--color-bilibili)' },
  { key: 'weibo', label: '微博', icon: '📢', color: 'var(--color-weibo)' },
]

// Mock feed data
const mockFeed = [
  { id: 1, platform: 'bilibili', type: 'video', title: '【听潮阁•凌音】T.萨满 7.8 晚个播唱歌', time: '2小时前', url: 'https://www.bilibili.com/', views: '1.2万' },
  { id: 2, platform: 'douyin', type: 'live', title: '昨晚个播回放：Q版小电人纯享版', time: '1天前', url: 'https://www.douyin.com/', views: '8.5万' },
  { id: 3, platform: 'weibo', type: 'post', title: '听潮阁三周年演唱会官宣！萨满确认参演', time: '2天前', url: 'https://weibo.com/', views: '' },
  { id: 4, platform: 'bilibili', type: 'video', title: 'T.萨满《达尔文》｜敲好听的船新版本', time: '3天前', url: 'https://www.bilibili.com/', views: '2.1万' },
  { id: 5, platform: 'douyin', type: 'music', title: '新歌《做个好梦》片段抢先听', time: '4天前', url: 'https://www.douyin.com/', views: '15万' },
  { id: 6, platform: 'weibo', type: 'post', title: '萨满登央视《开播吧！国潮》精彩回顾', time: '5天前', url: 'https://weibo.com/', views: '' },
  { id: 7, platform: 'bilibili', type: 'video', title: 'T.萨满《暴雨》绝绝子翻唱', time: '6天前', url: 'https://www.bilibili.com/', views: '1.8万' },
  { id: 8, platform: 'douyin', type: 'video', title: '呼吸麦专场｜让满天星都睡不着的低音', time: '1周前', url: 'https://www.douyin.com/', views: '22万' },
]

const platformMeta = {
  douyin: { color: 'var(--color-douyin)', label: '抖音' },
  bilibili: { color: 'var(--color-bilibili)', label: 'B站' },
  weibo: { color: 'var(--color-weibo)', label: '微博' },
}

export default function FeedPage() {
  const [activeTab, setActiveTab] = useState('all')
  const [feed, setFeed] = useState(mockFeed)

  const filtered = activeTab === 'all'
    ? feed
    : feed.filter(f => f.platform === activeTab)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px' }}
    >
      <h1 style={{
        fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-text)',
        textAlign: 'center', marginBottom: 8, letterSpacing: 1,
      }}>
        📡 最新动态
      </h1>
      <p style={{ textAlign: 'center', color: 'var(--color-muted)', marginBottom: 32, fontSize: '0.9rem' }}>
        聚合抖音 · B站 · 微博三大平台内容
      </p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 32 }}>
        {tabs.map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            style={{
              padding: '8px 20px', borderRadius: 'var(--radius-full)',
              border: key === activeTab ? '1.5px solid var(--color-star)' : '1px solid var(--color-border)',
              background: key === activeTab ? 'rgba(255,215,0,0.08)' : 'var(--color-surface)',
              color: key === activeTab ? 'var(--color-star)' : 'var(--color-text-dim)',
              fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            {icon} {label}
          </button>
        ))}
      </div>

      {/* Feed timeline */}
      <div style={{ position: 'relative' }}>
        {/* Timeline line */}
        <div style={{
          position: 'absolute', left: 20, top: 0, bottom: 0, width: 2,
          background: 'var(--color-border)',
        }} />

        {filtered.map((item, i) => {
          const meta = platformMeta[item.platform]
          return (
            <motion.a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              style={{
                display: 'flex', gap: 20, paddingLeft: 0,
                marginBottom: 24, textDecoration: 'none',
                position: 'relative',
              }}
            >
              {/* Timeline dot */}
              <div style={{
                width: 42, height: 42, borderRadius: '50%',
                background: meta.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, fontSize: 16, zIndex: 1,
                boxShadow: `0 0 12px ${meta.color}44`,
              }}>
                {item.type === 'video' ? '▶' : item.type === 'live' ? '🔴' : '📄'}
              </div>

              {/* Content card */}
              <div style={{
                flex: 1, background: 'var(--color-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                padding: 16,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{
                    fontSize: '0.75rem', fontWeight: 600,
                    color: meta.color, padding: '2px 8px',
                    borderRadius: 'var(--radius-full)',
                    background: `${meta.color}18`,
                  }}>
                    {meta.label}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>{item.time}</span>
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--color-text)', lineHeight: 1.5 }}>
                  {item.title}
                </div>
                {item.views && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: 6 }}>
                    👁 {item.views} 次观看
                  </div>
                )}
              </div>
            </motion.a>
          )
        })}
      </div>
    </motion.div>
  )
}
