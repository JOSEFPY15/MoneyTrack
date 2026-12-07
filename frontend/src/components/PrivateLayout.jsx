import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, ArrowLeftRight, WalletCards, PiggyBank, ChartNoAxesCombined, History, Settings, LogOut, Menu, X, Landmark, ShieldCheck } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { api } from '../services/api.js'
import ThemeToggle from './ThemeToggle.jsx'

const navigation = [
  ['/app/dashboard', 'Dashboard', LayoutDashboard], ['/app/transactions', 'Movimientos', ArrowLeftRight],
  ['/app/budgets', 'Presupuestos', WalletCards], ['/app/savings', 'Metas de ahorro', PiggyBank],
  ['/app/statistics', 'Estadísticas', ChartNoAxesCombined], ['/app/history', 'Historial', History], ['/app/settings', 'Configuración', Settings],
]

export default function PrivateLayout({ theme, onThemeChange }) {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')

  async function logout() {
    try { await api('/api/auth/logout', { method: 'POST' }); setUser(null); navigate('/login') }
    catch (err) { setError(err.message) }
  }

  return <div className="private-app">
    <aside id="financial-navigation" className={`app-sidebar${open ? ' sidebar-open' : ''}`}>
      <NavLink className="app-brand" to="/app/dashboard"><span className="app-brand-mark"><Landmark size={19}/></span><span><strong>MoneyTrack</strong><small>FINANZAS PERSONALES</small></span></NavLink>
      <div className="sidebar-caption">ESPACIO PERSONAL</div>
      <nav aria-label="Navegación financiera">{navigation.map(([to, label, Icon]) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><Icon size={17}/><span>{label}</span></NavLink>)}{user?.isAdmin && <NavLink to="/app/admin" onClick={() => setOpen(false)} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}><ShieldCheck size={17}/><span>Administrador</span></NavLink>}</nav>
      <div className="sidebar-bottom"><div className="sidebar-user"><span className="user-avatar">{user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}</span><span><strong>{user?.name}</strong><small>{user?.email}</small></span></div><button className="sidebar-logout" type="button" onClick={logout}><LogOut size={16}/> Cerrar sesión</button>{error && <small className="inline-error">{error}</small>}</div>
    </aside>
    {open && <button className="sidebar-backdrop" aria-label="Cerrar menú" onClick={() => setOpen(false)} />}
    <div className="app-main"><header className="app-topbar"><button className="sidebar-menu-button" type="button" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open} aria-controls="financial-navigation" onClick={() => setOpen(!open)}>{open ? <X size={19}/> : <Menu size={19}/>}</button><span>Tu espacio financiero</span><ThemeToggle theme={theme} onChange={onThemeChange}/><span className="topbar-greeting">Hola, {user?.name?.split(' ')[0]}</span></header><main className="app-content"><Outlet/></main></div>
  </div>
}
