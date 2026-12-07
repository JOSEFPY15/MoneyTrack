import { Link } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import logo from '../assets/moneytrack-logo-optimized.png'

export default function Header({ theme, onThemeChange, menuOpen, onMenuChange, onNavigate }) {
  return <header className="site-header">
    <Link className="brand" to="/" aria-label="MoneyTrack, ir al inicio">
      <img className="brand-logo" src={logo} alt="MoneyTrack" />
      <span className="brand-copy"><strong>Money<span>Track</span></strong><small>Toma el control de tu dinero</small></span>
    </Link>
    <Navbar menuOpen={menuOpen} onNavigate={onNavigate} />
    <div className="header-actions"><ThemeToggle theme={theme} onChange={onThemeChange} />
      <div className="account-links"><Link className="header-register" to="/register">Crear cuenta</Link><Link className="button button-small button-primary header-login" to="/login">Iniciar sesión <span aria-hidden="true">↗</span></Link></div>
      <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="public-navigation" onClick={() => onMenuChange(!menuOpen)}><span></span><span></span></button>
    </div>
  </header>
}
