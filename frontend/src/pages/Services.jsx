import { ArrowDownLeft, ArrowRight, ChartNoAxesCombined, Clock3, PiggyBank, WalletCards, WalletMinimal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

const items = [
  { icon: ArrowDownLeft, title: 'Administración de ingresos', body: 'Registra las entradas de dinero y consulta su origen en un solo lugar.', path: '/app/transactions' },
  { icon: WalletMinimal, title: 'Control de gastos', body: 'Clasifica tus gastos para reconocer patrones en tus movimientos.', path: '/app/transactions' },
  { icon: WalletCards, title: 'Presupuestos', body: 'Define límites por categoría y compara tu actividad con lo que planeaste.', path: '/app/budgets' },
  { icon: PiggyBank, title: 'Metas de ahorro', body: 'Establece objetivos personales y consulta el avance de tus aportaciones.', path: '/app/savings' },
  { icon: ChartNoAxesCombined, title: 'Estadísticas financieras', body: 'Explora resúmenes y tendencias calculados con tus movimientos.', path: '/app/statistics' },
  { icon: Clock3, title: 'Historial de movimientos', body: 'Revisa, busca y filtra tus operaciones registradas.', path: '/app/history' },
]

export default function Services() {
  const { user } = useAuth()
  return <section className="content-page"><span className="section-label">HERRAMIENTAS PARA TU DÍA A DÍA</span><h1>Todo lo esencial,<br/><span>en perspectiva.</span></h1><p>MoneyTrack reúne estas herramientas en su espacio privado. La información se registra en tu cuenta y las vistas financieras consultan tus datos guardados.</p><div className="content-cards">{items.map(({ icon: Icon, title, body, path }) => <article className="content-card" key={title}><span><Icon size={22}/></span><h2>{title}</h2><p>{body}</p><Link className="text-link blue-link" to={user ? path : '/register'}>{user ? 'Utilizar servicio' : 'Crear una cuenta'} <ArrowRight size={15}/></Link></article>)}</div><div className="services-account-cta"><p>{user ? 'Tus herramientas ya están conectadas a tu cuenta.' : '¿Ya tienes cuenta?'}</p><Link className="button button-secondary" to={user ? '/app/dashboard' : '/login'}>{user ? 'Ir a mi resumen' : 'Iniciar sesión'}</Link></div></section>
}
