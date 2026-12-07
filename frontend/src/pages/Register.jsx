import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserRound, Mail, LockKeyhole } from 'lucide-react'
import { api } from '../services/api.js'
import { useAuth } from '../hooks/useAuth.js'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', passwordConfirm: '', acceptedTerms: false })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { refresh } = useAuth()
  function change(event) { const { name, value, checked, type } = event.target; setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value })) }
  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true)
    if (form.password !== form.passwordConfirm) { setError('Las contraseñas no coinciden.'); setLoading(false); return }
    try {
      await api('/api/auth/register', { method: 'POST', body: JSON.stringify(form) })
      await refresh()
      navigate('/app/dashboard', { replace: true })
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return <main className="auth-page register-page"><section className="auth-card"><span className="auth-kicker">EMPIEZA CON CLARIDAD</span><h1>Tu próximo paso<br/><span>comienza aquí.</span></h1><p>Crea tu espacio financiero personal.</p><form onSubmit={submit} className="auth-form"><label>Nombre completo<span className="auth-input"><UserRound size={16}/><input name="name" value={form.name} onChange={change} autoComplete="name" required minLength="2" maxLength="100" placeholder="Tu nombre"/></span></label><label>Correo electrónico<span className="auth-input"><Mail size={16}/><input name="email" type="email" value={form.email} onChange={change} autoComplete="email" required maxLength="150" placeholder="tu@correo.com"/></span></label><label>Contraseña<span className="auth-input"><LockKeyhole size={16}/><input name="password" type="password" value={form.password} onChange={change} autoComplete="new-password" required minLength="12" maxLength="200" placeholder="Mín. 12 caracteres, número y símbolo"/></span></label><label>Confirmar contraseña<span className="auth-input"><LockKeyhole size={16}/><input name="passwordConfirm" type="password" value={form.passwordConfirm} onChange={change} autoComplete="new-password" required minLength="12" maxLength="200" placeholder="Repite tu contraseña"/></span></label><label className="terms-check"><input type="checkbox" name="acceptedTerms" checked={form.acceptedTerms} onChange={change} required/><span>Acepto el <Link to="/privacy" target="_blank">aviso de privacidad</Link> y los <Link to="/terms" target="_blank">términos de uso</Link>.</span></label>{error && <p className="auth-message error" role="alert">{error}</p>}<button className="button button-primary auth-submit" disabled={loading}>{loading ? 'Creando cuenta…' : 'Crear cuenta'} <span>↗</span></button></form><div className="auth-switch">¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link></div><Link className="auth-back" to="/">← Volver al sitio</Link></section><aside className="auth-aside"><div className="auth-aside-mark">MT</div><strong>Tu historia financiera<br/>merece claridad.</strong><p>Un espacio para organizarte y avanzar hacia tus metas.</p></aside></main>
}
