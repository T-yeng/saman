import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const AuthContext = createContext(null)

// Mock Douyin OAuth user database
function mockDouyinAuth() {
  return {
    douyinId: 'dy_saman_fan_001',
    nickname: '满天星·星轨用户',
    avatar: '',
    badgeLevel: Math.floor(Math.random() * 21) + 1, // 灯牌等级 1-21
    badgeName: '',
    intimacy: Math.floor(Math.random() * 200000), // 亲密度
    followingSince: '2024-03-15',
    level: Math.floor(Math.random() * 60) + 1, // 抖音等级
  }
}

function getBadgeName(level) {
  if (level >= 20) return '至尊满天星'
  if (level >= 16) return '钻石满天星'
  if (level >= 12) return '黄金满天星'
  if (level >= 8) return '白银满天星'
  if (level >= 4) return '青铜满天星'
  return '新晋满天星'
}

const STORAGE_KEY = 'saman-user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) }
    catch { return null }
  })
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  // Compute badge name
  useEffect(() => {
    if (user && !user.badgeName) {
      setUser(prev => ({ ...prev, badgeName: getBadgeName(prev.badgeLevel) }))
    }
  }, [user?.badgeLevel])

  const login = useCallback(async () => {
    setIsLoggingIn(true)
    // Simulate Douyin OAuth redirect + callback
    await new Promise(r => setTimeout(r, 1200))
    const profile = mockDouyinAuth()
    profile.badgeName = getBadgeName(profile.badgeLevel)
    setUser(profile)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
    setIsLoggingIn(false)
    return profile
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  const updateUser = useCallback((updates) => {
    setUser(prev => {
      const next = { ...prev, ...updates }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoggingIn, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
