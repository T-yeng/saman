import { usePlayer } from '../../context/PlayerContext'
import { motion, AnimatePresence } from 'framer-motion'
import { HiPlay, HiPause, HiStop, HiExternalLink } from 'react-icons/hi'

export default function MiniPlayer() {
  const { currentTrack, isPlaying, togglePlay, stop, getEmbedUrl } = usePlayer()

  return (
    <AnimatePresence>
      {currentTrack && (
        <motion.div
          initial={{ y: 80 }}
          animate={{ y: 0 }}
          exit={{ y: 80 }}
          transition={{ type: 'spring', stiffness: 200, damping: 24 }}
          style={{
            position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 200,
            height: 64,
            background: 'rgba(10,10,15,0.92)',
            backdropFilter: 'blur(20px)',
            borderTop: '1px solid var(--color-border)',
            display: 'flex', alignItems: 'center',
            padding: '0 24px', gap: 16,
          }}
        >
          {/* Top indicator bar */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 2,
            background: isPlaying
              ? 'linear-gradient(90deg, var(--color-star), var(--color-purple), var(--color-star))'
              : 'var(--color-border)',
            backgroundSize: '200% 100%',
            animation: isPlaying ? 'shimmer 2s linear infinite' : 'none',
          }} />

          {/* Song info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius-sm)',
              background: currentTrack.isOriginal
                ? 'linear-gradient(135deg, var(--color-star-dim), var(--color-star))'
                : 'linear-gradient(135deg, var(--color-purple-dim), var(--color-purple))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, flexShrink: 0,
            }}>
              {currentTrack.isOriginal ? '🟡' : '🎵'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{
                fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text)',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {currentTrack.title}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                T.萨满 · {currentTrack.isOriginal ? '原创' : '翻唱'}
                {currentTrack.embed?.type === 'bilibili' && (
                  <span style={{ marginLeft: 8, color: 'var(--color-bilibili)', fontSize: '0.7rem' }}>B站源</span>
                )}
                {currentTrack.embed?.type === 'netease' && (
                  <span style={{ marginLeft: 8, color: '#C62F2F', fontSize: '0.7rem' }}>网易云源</span>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={togglePlay}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: isPlaying ? 'var(--color-purple)' : 'var(--color-star)',
                color: 'var(--color-void)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: 'none', cursor: 'pointer', fontSize: 18,
              }}
            >
              {isPlaying ? <HiPause size={20} /> : <HiPlay size={20} style={{ marginLeft: 2 }} />}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={stop}
              style={{
                width: 30, height: 30, borderRadius: '50%',
                background: 'transparent', border: '1px solid var(--color-border)',
                color: 'var(--color-muted)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: 14,
              }}
            >
              <HiStop size={14} />
            </motion.button>

            {currentTrack.embed?.id && (
              <a
                href={
                  currentTrack.embed.type === 'bilibili'
                    ? `https://www.bilibili.com/video/${currentTrack.embed.id}`
                    : currentTrack.embed.type === 'netease'
                    ? `https://music.163.com/#/song?id=${currentTrack.embed.id}`
                    : '#'
                }
                target="_blank" rel="noopener noreferrer"
                style={{
                  fontSize: '0.78rem', color: 'var(--color-purple)',
                  textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4,
                  whiteSpace: 'nowrap',
                }}
              >
                <HiExternalLink size={14} /> 源平台
              </a>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
