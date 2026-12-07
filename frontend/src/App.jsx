import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import PrivateLayout from './components/PrivateLayout.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { useAuth } from './hooks/useAuth.js'
import './App.css'

const Home = lazy(() => import('./pages/Home.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Mission = lazy(() => import('./pages/Mission.jsx'))
const Services = lazy(() => import('./pages/Services.jsx'))
const Clients = lazy(() => import('./pages/Clients.jsx'))
const Gallery = lazy(() => import('./pages/Gallery.jsx'))
const Testimonials = lazy(() => import('./pages/Testimonials.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Legal = lazy(() => import('./pages/Legal.jsx'))
const Login = lazy(() => import('./pages/Login.jsx'))
const Register = lazy(() => import('./pages/Register.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Transactions = lazy(() => import('./pages/Transactions.jsx'))
const Budgets = lazy(() => import('./pages/Budgets.jsx'))
const Savings = lazy(() => import('./pages/Savings.jsx'))
const Statistics = lazy(() => import('./pages/Statistics.jsx'))
const Settings = lazy(() => import('./pages/Settings.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))

const pageTitles = {
  '/': 'Inicio', '/about': 'Sobre nosotros', '/mission': 'Misión y visión', '/services': 'Servicios',
  '/clients': 'Clientes y aliados', '/gallery': 'Galería', '/testimonials': 'Testimonios', '/contact': 'Contacto',
  '/privacy': 'Aviso de privacidad', '/terms': 'Términos de uso', '/login': 'Iniciar sesión', '/register': 'Crear cuenta',
  '/app/dashboard': 'Dashboard', '/app/transactions': 'Movimientos', '/app/budgets': 'Presupuestos', '/app/savings': 'Metas de ahorro', '/app/statistics': 'Estadísticas', '/app/history': 'Historial', '/app/settings': 'Configuración', '/app/admin': 'Administrador',
}

function AuthGate({ theme, onThemeChange }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="loading-screen"><span className="loading-spinner"/>Comprobando sesión…</div>
  return user ? <PrivateLayout theme={theme} onThemeChange={onThemeChange}/> : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

function PublicLayout({ theme, setTheme }) {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const accountScreen = ['/login', '/register'].includes(location.pathname)
  // Synchronize the mobile navigation with route changes, including browser back/forward.
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { document.title = `${pageTitles[location.pathname] || 'MoneyTrack'} | MoneyTrack`; window.scrollTo({ top: 0, behavior: 'smooth' }); setMenuOpen(false) }, [location.pathname])
  return <div className={accountScreen ? 'account-shell' : 'site-shell'}>{accountScreen ? <main id="main-content"><Outlet/></main> : <><a className="skip-link" href="#main-content">Saltar al contenido</a><Header theme={theme} onThemeChange={setTheme} menuOpen={menuOpen} onMenuChange={setMenuOpen} onNavigate={() => setMenuOpen(false)}/><main id="main-content"><Outlet/></main><Footer/></>}</div>
}

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('moneytrack-theme') || 'light')
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('moneytrack-theme', theme) }, [theme])
  const publicPages = [['/', Home], ['/about', About], ['/mission', Mission], ['/services', Services], ['/clients', Clients], ['/gallery', Gallery], ['/testimonials', Testimonials], ['/contact', Contact], ['/privacy', () => <Legal type="privacy"/>], ['/terms', () => <Legal type="terms"/>]]
  return <AuthProvider><BrowserRouter><Suspense fallback={<div className="loading-screen"><span className="loading-spinner"/>Cargando MoneyTrack…</div>}><Routes>
    <Route element={<PublicLayout theme={theme} setTheme={setTheme}/>}>{publicPages.map(([path, Page]) => <Route key={path} path={path} element={<Page/>}/>)}<Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/></Route>
    <Route path="/app" element={<AuthGate theme={theme} onThemeChange={setTheme}/> }><Route index element={<Navigate to="dashboard" replace/>}/><Route path="dashboard" element={<Dashboard/>}/><Route path="transactions" element={<Transactions/>}/><Route path="budgets" element={<Budgets/>}/><Route path="savings" element={<Savings/>}/><Route path="statistics" element={<Statistics/>}/><Route path="history" element={<Transactions history/>}/><Route path="settings" element={<Settings/>}/><Route path="admin" element={<Admin/>}/></Route>
    <Route path="*" element={<section className="content-page"><span className="section-label">PÁGINA NO ENCONTRADA</span><h1>Sigamos por<br/><span>el camino correcto.</span></h1><p>La dirección que buscas no existe.</p><Link className="button button-primary" to="/">Volver al inicio</Link></section>}/>
  </Routes></Suspense></BrowserRouter></AuthProvider>
}

export default App
