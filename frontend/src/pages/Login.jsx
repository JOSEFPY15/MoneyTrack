import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LockKeyhole, Mail } from 'lucide-react'
import { api } from '../services/api.js'
import { useAuth } from '../hooks/useAuth.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { refresh } = useAuth()

  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true)
    try {
      await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      const user = await refresh()
      if (!user) {
        setError('La sesión no pudo confirmarse. Vuelve a intentarlo; si persiste, contacta soporte.')
        return
      }
      navigate(location.state?.from || '/app/dashboard', { replace: true })
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return <main className="auth-page"><section className="auth-card"><span className="auth-kicker">BIENVENIDO DE VUELTA</span><h1>Tu dinero, en<br/><span>perspectiva.</span></h1><p>Inicia sesión para continuar en tu espacio financiero.</p><form onSubmit={submit} className="auth-form"><label>Correo electrónico<span className="auth-input"><Mail size={16}/><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required maxLength="150" placeholder="tu@correo.com"/></span></label><label>Contraseña<span className="auth-input"><LockKeyhole size={16}/><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required maxLength="200" placeholder="Tu contraseña"/></span></label>{error && <p className="auth-message error" role="alert">{error}</p>}<button className="button button-primary auth-submit" disabled={loading}>{loading ? 'Ingresando…' : 'Iniciar sesión'} <span>↗</span></button></form><div className="auth-switch">¿Todavía no tienes cuenta? <Link to="/register">Crear cuenta</Link></div><Link className="auth-back" to="/">← Volver al sitio</Link></section><aside className="auth-aside"><div className="auth-aside-mark">MT</div><strong>Una relación más clara<br/>con tu dinero.</strong><p>Organiza, comprende y avanza a tu ritmo.</p></aside></main>
}
