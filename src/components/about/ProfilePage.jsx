import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { usePlayer } from '../../context/PlayerContext'
import songsData from '../../data/songs.json'
import { HiHeart, HiMusicNote, HiBadgeCheck, HiStar, HiArrowRight, HiLogin } from 'react-icons/hi'
import { useAdminImage } from '../../hooks/useAdminImage'

export default function ProfilePage() {
  const { user, login, isLoggingIn, logout } = useAuth()
  const { likedSongs, toggleLike, play } = usePlayer()
  const avatarSrc = useAdminImage('/images/avatar.svg')

  if (!user) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        style={{ maxWidth: 500, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>🎤</div>
        <h1 style={{
          fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-text)',
          marginBottom: 12, letterSpacing: 1,
        }}>
          登录星轨
        </h1>
        <p style={{ color: 'var(--color-muted)', marginBottom: 32, lineHeight: 1.8, fontSize: '0.95rem' }}>
          通过抖音账号登录，同步你的<strong style={{ color: 'var(--color-star)' }}>灯牌等级</strong>和
          <strong style={{ color: 'var(--color-purple-glow)' }}>亲密度</strong>，查看收藏歌曲
        </p>

        <motion.button
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.02 }}
          onClick={login}
          disabled={isLoggingIn}
          style={{
            padding: '14px 36px', borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(135deg, #FF0044, #FF3366)',
            color: '#fff', fontSize: '1.05rem', fontWeight: 700,
            border: 'none', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 10,
            opacity: isLoggingIn ? 0.7 : 1,
          }}
        >
          {isLoggingIn ? (
            <>⏳ 登录中...</>
          ) : (
            <>
              <span style={{ fontSize: 20 }}>🎵</span>
              抖音授权登录
            </>
          )}
        </motion.button>

        <p style={{ marginTop: 20, fontSize: '0.78rem', color: 'var(--color-muted)' }}>
          仅用于获取灯牌信息，不会获取您的隐私数据<br />
          本平台为非官方粉丝平台
        </p>
      </motion.div>
    )
  }

  // Get liked songs details from merged catalog
  const likedSongsData = (() => {
    try {
      const custom = JSON.parse(localStorage.getItem('saman-custom-songs') || '[]')
      const edits = JSON.parse(localStorage.getItem('saman-song-edits') || '{}')
      const merged = [...custom, ...songsData.catalog]
      const all = merged.map(s => edits[s.id] ? { ...s, title: edits[s.id].title || s.title, cover: edits[s.id].cover !== undefined ? edits[s.id].cover : s.cover, embed: { type: edits[s.id].embedType || s.embed?.type, id: edits[s.id].embedId || s.embed?.id }, category: edits[s.id].category || s.category, isOriginal: edits[s.id].isOriginal !== undefined ? edits[s.id].isOriginal : s.isOriginal } : s)
      return all.filter(s => likedSongs.includes(s.id))
    } catch { return songsData.catalog.filter(s => likedSongs.includes(s.id)) }
  })()

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px 60px' }}>

      {/* User Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'linear-gradient(135deg, rgba(26,26,46,0.95), rgba(45,27,105,0.3))',
          borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)',
          padding: 28, marginBottom: 32, display: 'flex', gap: 24, alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        {/* Avatar */}
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--color-star), var(--color-purple))',
          flexShrink: 0, boxShadow: 'var(--shadow-glow-star)',
          overflow: 'hidden',
        }}>
          <img
            src={avatarSrc}
            alt={user.nickname}
            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
            onError={(e) => { e.target.style.display = 'none' }}
          />
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 6 }}>
            {user.nickname}
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 8 }}>
            <span style={{
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: '0.85rem', color: 'var(--color-star)', fontWeight: 600,
              padding: '4px 12px', borderRadius: 'var(--radius-full)',
              background: 'rgba(255,215,0,0.1)',
            }}>
              <HiBadgeCheck /> {user.badgeName} (Lv.{user.badgeLevel})
            </span>
            <span style={{
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: '0.85rem', color: 'var(--color-purple-glow)', fontWeight: 600,
              padding: '4px 12px', borderRadius: 'var(--radius-full)',
              background: 'rgba(139,92,246,0.1)',
            }}>
              <HiStar /> 亲密度 {(user.intimacy / 10000).toFixed(1)}万
            </span>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>
            关注萨满始于 {user.followingSince} · 抖音等级 Lv.{user.level}
          </div>
        </div>

        {/* Logout */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={logout}
          style={{
            padding: '8px 20px', borderRadius: 'var(--radius-full)',
            background: 'transparent', border: '1px solid var(--color-border)',
            color: 'var(--color-muted)', cursor: 'pointer', fontSize: '0.85rem',
            whiteSpace: 'nowrap',
          }}
        >
          退出登录
        </motion.button>
      </motion.div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 36 }}>
        {[
          { icon: '❤️', value: likedSongs.length, label: '收藏歌曲' },
          { icon: '🎤', value: '270+', label: '萨满翻唱' },
          { icon: '🌟', value: user.badgeLevel, label: '灯牌等级' },
          { icon: '💫', value: `${(user.intimacy / 10000).toFixed(1)}万`, label: '亲密度' },
        ].map(({ icon, value, label }) => (
          <div key={label} style={{
            background: 'var(--color-surface)', borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)', padding: 20, textAlign: 'center',
          }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
            <div style={{ fontWeight: 700, fontSize: '1.3rem', color: 'var(--color-star)' }}>{value}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Liked Songs */}
      <div>
        <h2 style={{
          fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-text)',
          marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <HiHeart style={{ color: 'var(--color-star)' }} />
          我的收藏
          <span style={{ fontSize: '0.85rem', color: 'var(--color-muted)', fontWeight: 400 }}>
            ({likedSongsData.length} 首)
          </span>
        </h2>

        {likedSongsData.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: 60, color: 'var(--color-muted)',
            background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
          }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>💛</div>
            <div style={{ marginBottom: 8 }}>还没有收藏歌曲</div>
            <Link to="/radio" style={{ color: 'var(--color-purple)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              去满星电台发现歌曲 <HiArrowRight />
            </Link>
          </div>
        ) : (
          <div style={{
            background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)', overflow: 'hidden',
          }}>
            {likedSongsData.map((song, i) => (
              <motion.div
                key={song.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => play(song)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 20px', cursor: 'pointer',
                  borderBottom: i < likedSongsData.length - 1 ? '1px solid var(--color-border)' : 'none',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,215,0,0.04)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <span style={{ fontSize: 18, width: 28, textAlign: 'center' }}>
                  {song.isOriginal ? '🟡' : '🎵'}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.95rem' }}>
                    {song.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>
                    {song.isOriginal ? '原创' : '翻唱'} · {song.releaseDate}
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  onClick={(e) => { e.stopPropagation(); toggleLike(song.id) }}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--color-star)', fontSize: 20, padding: 4,
                  }}
                >
                  <HiHeart />
                </motion.button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
