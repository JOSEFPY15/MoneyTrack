import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, Wallet, PiggyBank, Plus, ArrowRight } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../services/api.js'

const money = (value) => value === null || value === undefined ? '—' : new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 }).format(Number(value))
const COLORS = ['#2563eb', '#60a5fa', '#0b2545', '#38bdf8', '#818cf8', '#14b8a6', '#93c5fd', '#64748b']

function SummaryCard({ title, value, icon: Icon, tone, note }) {
  return <article className="summary-card"><div className={`summary-icon ${tone}`}><Icon size={18}/></div><span>{title}</span><strong>{money(value)}</strong><small>{note}</small></article>
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [charts, setCharts] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([api('/api/dashboard/summary'), api('/api/dashboard/charts'), api('/api/dashboard/recent')])
      .then(([summaryResult, chartResult, recentResult]) => { if (active) { setSummary(summaryResult.summary); setCharts(chartResult.charts); setRecent(recentResult.transactions) } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  if (loading) return <div className="page-loading"><span className="loading-spinner"/>Cargando tu resumen…</div>
  return <div className="finance-page"><div className="page-heading"><div><span className="auth-kicker">TU PANORAMA FINANCIERO</span><h1>Dashboard</h1><p>Un resumen de tu actividad registrada.</p></div><Link className="button button-primary" to="/app/transactions"><Plus size={16}/> Nuevo movimiento</Link></div>
    {error && <div className="data-error" role="alert">{error}</div>}
    <section className="summary-grid"><SummaryCard title="Saldo disponible" value={summary?.balance} icon={Wallet} tone="tone-blue" note="Balance de todos tus movimientos"/><SummaryCard title="Ingresos del mes" value={summary?.monthlyIncome} icon={ArrowDownLeft} tone="tone-green" note="Ingresos registrados este mes"/><SummaryCard title="Gastos del mes" value={summary?.monthlyExpense} icon={ArrowUpRight} tone="tone-orange" note="Gastos registrados este mes"/><SummaryCard title="Ahorros acumulados" value={summary?.savingsTotal} icon={PiggyBank} tone="tone-violet" note="Aportaciones en tus metas"/></section>
    <section className="dashboard-charts"><article className="finance-panel chart-panel"><div className="panel-heading"><div><h2>Ingresos y gastos</h2><p>Actividad financiera por mes</p></div><span className="panel-period">Últimos meses</span></div>{charts?.monthly?.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={charts.monthly} margin={{ top: 8, right: 10, left: -15, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)"/><XAxis dataKey="month" tick={{ fontSize: 10 }} tickLine={false} axisLine={false}/><YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(value) => `$${Math.round(value / 1000)}k`}/><Tooltip formatter={(value) => money(value)} contentStyle={{ borderRadius: 10, borderColor: 'var(--line)', background: 'var(--surface)' }}/><Bar dataKey="income" name="Ingresos" fill="#2563eb" radius={[4,4,0,0]}/><Bar dataKey="expense" name="Gastos" fill="#93c5fd" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div> : <EmptyChart text="Aún no hay movimientos para comparar."/>}</article>
      <article className="finance-panel chart-panel"><div className="panel-heading"><div><h2>Gastos por categoría</h2><p>Distribución de este mes</p></div></div>{charts?.categories?.length ? <div className="donut-wrap"><ResponsiveContainer width="100%" height={195}><PieChart><Pie data={charts.categories} dataKey="amount" nameKey="category" innerRadius={52} outerRadius={78} paddingAngle={3}>{charts.categories.map((item, index) => <Cell key={item.categoryId} fill={COLORS[index % COLORS.length]}/>)}</Pie><Tooltip formatter={(value) => money(value)} contentStyle={{ borderRadius: 10, borderColor: 'var(--line)', background: 'var(--surface)' }}/></PieChart></ResponsiveContainer><div className="legend-list">{charts.categories.slice(0, 5).map((item, index) => <span key={item.categoryId}><i style={{ background: COLORS[index % COLORS.length] }}/>{item.category}<b>{money(item.amount)}</b></span>)}</div></div> : <EmptyChart text="Cuando registres gastos, verás aquí tus categorías."/>}</article></section>
    <article className="finance-panel recent-panel"><div className="panel-heading"><div><h2>Movimientos recientes</h2><p>Las últimas operaciones registradas</p></div><Link to="/app/history" className="panel-link">Ver historial <ArrowRight size={14}/></Link></div>{recent.length ? <div className="table-scroll"><table className="finance-table"><thead><tr><th>Movimiento</th><th>Categoría</th><th>Fecha</th><th>Tipo</th><th className="amount-cell">Importe</th></tr></thead><tbody>{recent.map((item) => <tr key={item.id}><td>{item.description || item.category}</td><td>{item.category}</td><td>{new Date(`${item.transactionDate.slice(0,10)}T12:00:00`).toLocaleDateString('es-MX')}</td><td><span className={`type-pill ${item.type}`}>{item.type === 'income' ? 'Ingreso' : 'Gasto'}</span></td><td className={`amount-cell ${item.type}`}>{item.type === 'income' ? '+' : '−'}{money(item.amount)}</td></tr>)}</tbody></table></div> : <div className="empty-state"><span>Aún no tienes movimientos</span><p>Al registrar un ingreso o gasto, aparecerá aquí.</p><Link to="/app/transactions" className="text-link blue-link">Registrar un movimiento →</Link></div>}</article>
  </div>
}

function EmptyChart({ text }) { return <div className="chart-empty"><AreaChart width={32} height={32} data={[]}><Area dataKey="value"/></AreaChart><span>{text}</span></div> }
