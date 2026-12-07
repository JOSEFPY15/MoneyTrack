import { NavLink } from 'react-router-dom'

const links = [
  ['/', 'Inicio'], ['/about', 'Nosotros'], ['/mission', 'Misión'],
  ['/services', 'Servicios'], ['/clients', 'Aliados'], ['/gallery', 'Galería'],
  ['/testimonials', 'Testimonios'], ['/contact', 'Contacto'],
]

export default function Navbar({ menuOpen, onNavigate }) {
  return <nav id="public-navigation" className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Navegación principal">
    {links.map(([href, label]) => <NavLink key={href} to={href} end={href === '/'} onClick={onNavigate}>{label}</NavLink>)}
  </nav>
}

