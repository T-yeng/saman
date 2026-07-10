import { NavLink } from 'react-router-dom'
import { HiHome, HiMusicNote, HiRss, HiCalendar, HiUser, HiLogin, HiPhotograph, HiCog } from 'react-icons/hi'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useAdminImage } from '../../hooks/useAdminImage'
import { useSparkle } from '../shared/SparkleEffect'

const links = [
  { to: '/', icon: HiHome, label: '首页' },
  { to: '/radio', icon: HiMusicNote, label: '听歌' },
  { to: '/feed', icon: HiRss, label: '动态' },
  { to: '/schedule', icon: HiCalendar, label: '日程' },
  { to: '/gallery', icon: HiPhotograph, label: '二创' },
  { to: '/about', icon: HiUser, label: '关于' },
]

export default function Navbar() {
  const { user } = useAuth()
  const avatarSrc = useAdminImage('/images/avatar.svg')
  const { triggerSparkle, SparkleOverlay } = useSparkle()

  const handleNavClick = (e) => {
    triggerSparkle(e.clientX, e.clientY)
  }

  return (
    <>
      <SparkleOverlay />

      <motion.nav
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
          background: 'linear-gradient(180deg, rgba(15,10,30,0.97) 0%, rgba(10,10,15,0.88) 100%)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(201,169,110,0.15)',
          boxShadow: '0 2px 40px rgba(139,92,246,0.08), 0 1px 2px rgba(255,215,0,0.04)',
          height: 68, display: 'flex', alignItems: 'center', padding: '0 24px',
        }}
      >
        {/* Animated logo */}
        <NavLink to="/" onClick={handleNavClick}
          style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', marginRight: 20, position: 'relative' }}>
          {/* Glow ring */}
          <div style={{
            position: 'absolute', left: -4, top: -4, width: 44, height: 44,
            borderRadius: '50%',
            background: 'conic-gradient(from 0deg, #FFD700, #8B5CF6, #FFD700, #8B5CF6)',
            opacity: 0.3, animation: 'spin 4s linear infinite',
          }} />
          <img src={avatarSrc} alt="T.萨满"
            style={{
              width: 38, height: 38, borderRadius: '50%', objectFit: 'cover',
              border: '2px solid rgba(255,215,0,0.4)',
              boxShadow: '0 0 16px rgba(255,215,0,0.2)',
              position: 'relative', zIndex: 1,
            }}
            onError={(e) => { e.target.src = '/images/avatar.svg' }} />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
            <span style={{
              fontWeight: 800, fontSize: '1.25rem',
              background: 'linear-gradient(135deg, #FFD700 0%, #F0C050 40%, #E8A840 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              letterSpacing: 2, textShadow: '0 0 20px rgba(255,215,0,0.3)',
            }}>星轨</span>
            <span style={{ fontSize: '0.6rem', color: 'var(--color-muted)', letterSpacing: 1, marginTop: -1 }}>
              STELLAR TRACK
            </span>
          </div>
        </NavLink>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: 2, flex: 1, overflow: 'hidden' }}>
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'}
              onClick={handleNavClick}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '8px 15px', borderRadius: 'var(--radius-full)',
                textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500,
                color: isActive ? '#FFD700' : 'var(--color-text-dim)',
                background: isActive
                  ? 'linear-gradient(135deg, rgba(255,215,0,0.1), rgba(255,215,0,0.04))'
                  : 'transparent',
                border: isActive ? '1px solid rgba(255,215,0,0.2)' : '1px solid transparent',
                transition: 'all 0.25s',
                whiteSpace: 'nowrap',
                position: 'relative',
              })}
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </div>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Stars decoration */}
          <motion.span
            animate={{ opacity: [0.3, 0.7, 0.3], scale: [0.95, 1.05, 0.95] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            style={{ fontSize: 14, color: '#FFD700', marginRight: 2 }}
          >✦</motion.span>

          {/* Admin */}
          <NavLink to="/admin" title="管理后台"
            onClick={handleNavClick}
            style={{
              color: 'var(--color-muted)', padding: 8, borderRadius: '50%',
              display: 'flex', alignItems: 'center', transition: 'all 0.2s',
              border: '1px solid transparent',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#FFD700'; e.currentTarget.style.borderColor = 'rgba(255,215,0,0.3)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-muted)'; e.currentTarget.style.borderColor = 'transparent' }}
          ><HiCog size={20} /></NavLink>

          {/* User */}
          {user ? (
            <NavLink to="/profile" onClick={handleNavClick} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 14px', borderRadius: 'var(--radius-full)',
              background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(139,92,246,0.05))',
              border: '1px solid rgba(139,92,246,0.25)',
              textDecoration: 'none', color: 'var(--color-text)', fontSize: '0.83rem', fontWeight: 500,
              transition: 'all 0.2s',
            }}>
              <img src={avatarSrc} alt="" style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover', border: '1.5px solid rgba(255,215,0,0.3)' }}
                onError={(e) => { e.target.src = '/images/avatar.svg' }} />
              <span style={{ color: 'var(--color-purple-glow)', fontWeight: 600 }}>Lv.{user.badgeLevel}</span>
            </NavLink>
          ) : (
            <NavLink to="/profile" onClick={handleNavClick} style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '7px 18px', borderRadius: 'var(--radius-full)',
              background: 'linear-gradient(135deg, #FF0044, #FF3366)',
              color: '#fff', textDecoration: 'none', fontSize: '0.83rem', fontWeight: 600,
              boxShadow: '0 2px 12px rgba(255,0,68,0.3)',
              transition: 'all 0.2s',
            }}>
              <HiLogin size={15} /> 登录
            </NavLink>
          )}
        </div>
      </motion.nav>

      {/* Spin animation keyframes via style tag */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  )
}
