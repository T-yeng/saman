import { useState, useRef } from 'react'
import { usePlayer } from '../../context/PlayerContext'
import { motion, AnimatePresence } from 'framer-motion'
import WaveformVisualizer from './WaveformVisualizer'
import { HiPlay, HiPause, HiHeart, HiOutlineHeart, HiStop, HiExternalLink, HiArrowsExpand, HiX, HiMusicNote } from 'react-icons/hi'
import { useSparkle } from '../shared/SparkleEffect'

const categoryLabels = {
  original: '原创', pop: '流行', rock: '摇滚', guofeng: '国风',
  sweet: '甜歌', folk: '民谣', collab: '合唱', live: '现场',
}

export default function NowPlaying() {
  const { currentTrack, isPlaying, togglePlay, stop, toggleLike, isLiked, getEmbedInfo } = usePlayer()
  const [fullscreen, setFullscreen] = useState(false)
  const wasPlayingRef = useRef(false)
  const audioRef = useRef(null)
  const videoRef = useRef(null)

  const { triggerSparkle, SparkleOverlay } = useSparkle()
  const embedInfo = currentTrack ? getEmbedInfo(currentTrack) : null
  const hasEmbed = embedInfo && (embedInfo.url || embedInfo.isFile)
  const hasIframeEmbed = embedInfo && embedInfo.url && !embedInfo.isFile
  const hasFileEmbed = embedInfo && embedInfo.isFile

  const handlePlayClick = (e) => {
    triggerSparkle(e.clientX, e.clientY)
    togglePlay()
  }
  const handleStopClick = (e) => {
    triggerSparkle(e.clientX, e.clientY)
    stop()
  }

  const openFullscreen = () => {
    wasPlayingRef.current = isPlaying
    if (isPlaying) togglePlay()
    setFullscreen(true)
  }
  const closeFullscreen = () => {
    setFullscreen(false)
    if (wasPlayingRef.current) setTimeout(() => togglePlay(), 300)
  }

  if (!currentTrack) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-xl)', border: '1px solid var(--color-border)', textAlign: 'center', color: 'var(--color-muted)' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🎵</div>
        <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text-dim)' }}>选择一首歌开始收听</div>
        <div style={{ fontSize: '0.85rem', marginTop: 4, lineHeight: 1.6 }}>
          点击右侧歌曲加载播放器<br />
          <span style={{ color: 'var(--color-star)', fontSize: '0.78rem' }}>B站 · 网易云 · 本地文件</span>
        </div>
      </motion.div>
    )
  }

  const liked = isLiked(currentTrack.id)

  return (
    <>
    <SparkleOverlay />
    <motion.div key={currentTrack.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      style={{ background: 'linear-gradient(135deg, rgba(26,26,46,0.95), rgba(18,18,31,0.95))', borderRadius: 'var(--radius-lg)', padding: 'var(--space-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-card)' }}>

      {/* Track info */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 18 }}>
        <div style={{ width: 64, height: 64, borderRadius: 'var(--radius-md)', background: currentTrack.cover ? `url(${currentTrack.cover}) center/cover` : currentTrack.isOriginal ? 'linear-gradient(135deg, var(--color-star-dim), var(--color-star))' : 'linear-gradient(135deg, var(--color-purple-dim), var(--color-purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0, overflow: 'hidden' }}>
          {!currentTrack.cover && (currentTrack.isOriginal ? '🟡' : '🎵')}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 4, lineHeight: 1.3 }}>{currentTrack.title}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--color-purple)', marginBottom: 3 }}>
            T.萨满 {currentTrack.isOriginal && <span style={{ color: 'var(--color-star)', fontWeight: 600 }}>· 原创</span>}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>{categoryLabels[currentTrack.category] || currentTrack.category} · {currentTrack.releaseDate || ''}</div>
        </div>
      </div>

      {/* Player area */}
      <div style={{ marginBottom: 16, borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#000', minHeight: 80, position: 'relative' }}>
        {!isPlaying && (
          <div style={{ padding: 16 }}><WaveformVisualizer /></div>
        )}

        {/* File audio */}
        {isPlaying && hasFileEmbed && embedInfo.fileType === 'audio-file' && (
          <div style={{ padding: 16, background: 'var(--color-surface)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <HiMusicNote size={24} style={{ color: 'var(--color-purple)' }} />
              <span style={{ color: 'var(--color-text)', fontWeight: 500, fontSize: '0.9rem' }}>
                {embedInfo.fileName || '本地音频文件'}
              </span>
            </div>
            <audio ref={audioRef} src={embedInfo.url} controls autoPlay
              style={{ width: '100%', borderRadius: 'var(--radius-sm)' }} />
          </div>
        )}

        {/* File video */}
        {isPlaying && hasFileEmbed && embedInfo.fileType === 'video-file' && (
          <div style={{ position: 'relative' }}>
            <video ref={videoRef} src={embedInfo.url} controls autoPlay
              style={{ width: '100%', maxHeight: 240, display: 'block' }} />
            <button onClick={openFullscreen} title="全屏" style={{
              position: 'absolute', top: 8, right: 8, width: 32, height: 32,
              borderRadius: 'var(--radius-sm)', background: 'rgba(0,0,0,0.6)',
              border: 'none', color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, zIndex: 2,
            }}><HiArrowsExpand /></button>
          </div>
        )}

        {/* External iframe (B站/网易云/QQ) */}
        {isPlaying && hasIframeEmbed && !fullscreen && (
          <>
            <iframe key={currentTrack.id} src={embedInfo.url}
              style={{ width: '100%', height: embedInfo.type === 'netease' ? 86 : 180, border: 'none' }}
              allow="autoplay; encrypted-media" allowFullScreen title={currentTrack.title} />
            {embedInfo.type === 'bilibili' && (
              <button onClick={openFullscreen} title="全屏最大化" style={{
                position: 'absolute', top: 8, right: 8, width: 32, height: 32,
                borderRadius: 'var(--radius-sm)', background: 'rgba(0,0,0,0.6)',
                border: 'none', color: '#fff', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, zIndex: 2,
              }}><HiArrowsExpand /></button>
            )}
          </>
        )}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={handleStopClick}
          style={{ width: 34, height: 34, borderRadius: '50%', background: 'transparent', border: '1.5px solid var(--color-border)', color: 'var(--color-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          title="停止"><HiStop size={16} /></motion.button>

        <motion.button whileTap={{ scale: 0.9 }} onClick={handlePlayClick}
          style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, var(--color-star), var(--color-star-glow))', color: 'var(--color-void)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, border: 'none', cursor: 'pointer', boxShadow: 'var(--shadow-glow-star)' }}>
          {isPlaying ? <HiPause size={26} /> : <HiPlay size={26} style={{ marginLeft: 3 }} />}
        </motion.button>

        <motion.button whileTap={{ scale: 0.9 }} onClick={() => toggleLike(currentTrack.id)}
          style={{ width: 34, height: 34, borderRadius: '50%', background: 'transparent', border: '1.5px solid var(--color-border)', color: liked ? 'var(--color-star)' : 'var(--color-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 16 }}
          title={liked ? '取消收藏' : '收藏'}>
          {liked ? <HiHeart size={20} /> : <HiOutlineHeart size={20} />}
        </motion.button>
      </div>

      {/* Status message */}
      <div style={{ textAlign: 'center', marginTop: 12, fontSize: '0.82rem' }}>
        {!hasEmbed ? (
          <span style={{ color: 'var(--color-muted)' }}>
            {currentTrack.isCustom ? '⚠️ 此歌曲未关联音源，请在管理后台编辑添加' : '暂无内嵌播放源'}
          </span>
        ) : !isPlaying ? (
          <span style={{ color: 'var(--color-text-dim)' }}>点击 ▶ 播放</span>
        ) : hasFileEmbed ? (
          <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>
            ▶ {embedInfo.fileType === 'video-file' ? '正在播放视频' : '正在播放音频'}
          </span>
        ) : (
          <span style={{ color: 'var(--color-star)', fontWeight: 600 }}>▶ 外部平台音源</span>
        )}
      </div>

      {/* External links */}
      {embedInfo?.type === 'bilibili' && embedInfo.url && (
        <a href={`https://www.bilibili.com/video/${currentTrack.embed.id}`} target="_blank" rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 10, padding: '10px 16px', borderRadius: 'var(--radius-full)', background: 'rgba(251,114,153,0.12)', border: '1px solid rgba(251,114,153,0.3)', color: 'var(--color-bilibili)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>
          <HiExternalLink /> 在 Bilibili 观看
        </a>
      )}
      {embedInfo?.type === 'netease' && embedInfo.url && (
        <a href={`https://music.163.com/#/song?id=${currentTrack.embed.id}`} target="_blank" rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 10, padding: '10px 16px', borderRadius: 'var(--radius-full)', background: 'rgba(198,47,47,0.12)', border: '1px solid rgba(198,47,47,0.3)', color: '#C62F2F', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>
          <HiExternalLink /> 在 网易云音乐 收听
        </a>
      )}

      {currentTrack.description && (
        <div style={{ marginTop: 12, fontSize: '0.82rem', color: 'var(--color-text-dim)', fontStyle: 'italic', textAlign: 'center', lineHeight: 1.6 }}>
          "{currentTrack.description}"
        </div>
      )}

      {/* Fullscreen modal for video files */}
      <AnimatePresence>
        {fullscreen && hasFileEmbed && embedInfo.fileType === 'video-file' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.95)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', background: 'rgba(0,0,0,0.6)', flexShrink: 0 }}>
              <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.95rem' }}>▶ {currentTrack.title}</span>
              <button onClick={closeFullscreen} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 18px', borderRadius: 'var(--radius-full)', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)', color: '#fff', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                <HiX size={20} /> 缩小
              </button>
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
              <video src={embedInfo.url} controls autoPlay
                style={{ maxWidth: '95vw', maxHeight: '85vh', borderRadius: 'var(--radius-md)' }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
    </>
  )
}
