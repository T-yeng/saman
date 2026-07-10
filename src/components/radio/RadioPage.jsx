import { motion } from 'framer-motion'
import StarryBackground from './StarryBackground'
import NowPlaying from './NowPlaying'
import SongList from './SongList'
import songsData from '../../data/songs.json'

export default function RadioPage() {
  const originalCount = songsData.catalog.filter(s => s.isOriginal).length
  const totalCount = songsData.catalog.length

  return (
    <div style={{ position: 'relative', minHeight: 'calc(100vh - 140px)', overflow: 'hidden' }}>
      <StarryBackground />

      <div style={{
        position: 'relative', zIndex: 1,
        maxWidth: 1200, margin: '0 auto', padding: '0 24px',
        display: 'grid', gridTemplateColumns: '380px 1fr',
        gap: 24, paddingTop: 24, paddingBottom: 40,
        height: 'calc(100vh - 140px)',
      }}>
        {/* Left — Now Playing (scrollable) */}
        <div style={{
          overflowY: 'auto',
          maxHeight: 'calc(100vh - 180px)',
          paddingRight: 8,
          scrollbarWidth: 'thin',
        }}>
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 150, damping: 20 }}
            style={{ marginBottom: 20, textAlign: 'center' }}
          >
            <h1 style={{
              fontSize: '1.6rem', fontWeight: 700,
              background: 'linear-gradient(135deg, var(--color-star), var(--color-star-glow))',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              marginBottom: 4, letterSpacing: 2,
            }}>
              🎙️ 满 星 电 台
            </h1>
            <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>
              T.萨满 · 全网最全曲库 · 原创 {originalCount} 首 · 翻唱 {totalCount - originalCount}+ 首
            </div>
          </motion.div>
          <NowPlaying />
        </div>

        {/* Right — Song List (scrollable) */}
        <div style={{
          overflowY: 'auto',
          maxHeight: 'calc(100vh - 180px)',
          scrollbarWidth: 'thin',
        }}>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 150, damping: 20 }}
            style={{
              background: 'rgba(18,18,31,0.9)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              padding: 'var(--space-lg)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <SongList />
          </motion.div>
        </div>
      </div>
    </div>
  )
}
