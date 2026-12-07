import { Link } from 'react-router-dom'
import logo from '../assets/moneytrack-logo-optimized.png'

const year = new Date().getFullYear()

export default function Footer() {
  return <footer className="site-footer">
    <div className="footer-main"><Link className="footer-brand" to="/"><img src={logo} alt="" /><span><strong>MoneyTrack</strong><small>Toma el control de tu dinero</small></span></Link>
      <p>Una forma más clara y consciente de acompañar tus decisiones financieras.</p>
      <div className="footer-links"><Link to="/about">Nosotros</Link><Link to="/services">Servicios</Link><Link to="/contact">Contacto</Link><Link to="/privacy">Aviso de privacidad</Link><Link to="/terms">Términos de uso</Link></div>
    </div>
    <div className="footer-social"><span>Encuéntranos en</span><span className="social-placeholder">Perfiles sociales oficiales pendientes de definir</span></div>
    <div className="footer-bottom"><span>© {year} MoneyTrack</span><span>Finanzas personales, con claridad.</span><span>Creada por Josef Alexander Sanchez Martinez</span></div>
  </footer>
}
