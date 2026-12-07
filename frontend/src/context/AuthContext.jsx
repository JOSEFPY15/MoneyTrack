import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context.js'
import { api } from '../services/api.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  async function refresh() {
    try { const result = await api('/api/auth/me'); setUser(result.user); return result.user }
    catch { setUser(null); return null }
    finally { setLoading(false) }
  }
  useEffect(() => {
    let active = true
    api('/api/auth/me').then(({ user: currentUser }) => { if (active) setUser(currentUser) })
      .catch(() => { if (active) setUser(null) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  const value = useMemo(() => ({ user, loading, refresh, setUser }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
