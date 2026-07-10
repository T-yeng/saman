import { motion } from 'framer-motion'
import { usePlayer } from '../../context/PlayerContext'
import { HiHeart, HiOutlineHeart } from 'react-icons/hi'

const categoryLabels = {
  original: '原创',
  pop: '流行', rock: '摇滚', guofeng: '国风',
  sweet: '甜歌', folk: '民谣', collab: '合唱', live: '现场',
}

export default function SongRow({ song, index }) {
  const { play, currentTrack, isPlaying, togglePlay, toggleLike, isLiked } = usePlayer()
  const isCurrent = currentTrack?.id === song.id
  const liked = isLiked(song.id)

  const handleClick = () => {
    if (isCurrent) {
      togglePlay()
    } else {
      play(song)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.015, type: 'spring', stiffness: 200, damping: 22 }}
      onClick={handleClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 16px', borderRadius: 'var(--radius-sm)',
        cursor: 'pointer',
        background: isCurrent ? 'rgba(255,215,0,0.06)' : 'transparent',
        border: isCurrent ? '1px solid rgba(255,215,0,0.2)' : '1px solid transparent',
        transition: 'background 0.2s, border 0.2s',
      }}
      whileHover={{ background: 'rgba(255,215,0,0.04)' }}
    >
      {/* Cover thumbnail */}
      <div style={{
        width: 40, height: 40, borderRadius: 'var(--radius-sm)', flexShrink: 0,
        background: song.cover
          ? `url(${song.cover}) center/cover`
          : song.isOriginal
            ? 'linear-gradient(135deg, var(--color-star-dim), var(--color-star))'
            : 'linear-gradient(135deg, var(--color-purple-dim), var(--color-purple))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18,
      }}>
        {!song.cover && (song.isOriginal ? '🟡' : '🎵')}
      </div>

      {/* Play/Number */}
      <div style={{ width: 28, textAlign: 'center', flexShrink: 0 }}>
        {isCurrent && isPlaying ? (
          <span style={{ color: 'var(--color-star)', fontSize: '0.85rem', fontWeight: 700 }}>
            ▶
          </span>
        ) : (
          <span style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>
            {index + 1}
          </span>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          fontWeight: isCurrent ? 700 : 500,
          color: isCurrent ? 'var(--color-star)' : 'var(--color-text)',
          fontSize: '0.95rem',
        }}>
          {song.title}
          {song.isOriginal && (
            <span style={{
              fontSize: '0.7rem', padding: '1px 6px', borderRadius: 'var(--radius-full)',
              background: 'rgba(255,215,0,0.15)', color: 'var(--color-star)'
            }}>原创</span>
          )}
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: 2 }}>
          {categoryLabels[song.category] || song.category} · {formatDuration(song.duration)}
          {song.tags?.slice(0, 2).map(t => (
            <span key={t} style={{ marginLeft: 8, color: 'var(--color-text-dim)' }}>#{t}</span>
          ))}
        </div>
      </div>

      {/* Like */}
      <motion.button
        whileTap={{ scale: 0.8 }}
        onClick={(e) => { e.stopPropagation(); toggleLike(song.id) }}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: liked ? 'var(--color-star)' : 'var(--color-muted)',
          fontSize: 18, padding: 4, flexShrink: 0,
        }}
      >
        {liked ? <HiHeart /> : <HiOutlineHeart />}
      </motion.button>
    </motion.div>
  )
}

function formatDuration(s) {
  if (!s) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}
