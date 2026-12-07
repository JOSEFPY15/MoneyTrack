import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, ChartNoAxesCombined } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../services/api.js'

const money = (value) => value === null || value === undefined ? '—' : new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value))
const periodNames = { week: 'Esta semana', month: 'Este mes', year: 'Este año', custom: 'Periodo personalizado' }

export default function Statistics() {
  const [period, setPeriod] = useState('month')
  const [dates, setDates] = useState({ from: '', to: '' })
  const [summary, setSummary] = useState(null)
  const [charts, setCharts] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let active = true
    api('/api/dashboard/summary')
      .then((result) => { if (active) setSummary(result.summary) })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    let active = true
    if (period === 'custom' && (!dates.from || !dates.to)) return () => { active = false }
    const query = new URLSearchParams({ period })
    if (period === 'custom') { query.set('from', dates.from); query.set('to', dates.to) }
    api(`/api/dashboard/charts?${query}`)
      .then((result) => { if (active) setCharts(result.charts) })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [period, dates.from, dates.to])
  return <div className="finance-page"><div className="page-heading"><div><span className="auth-kicker">OBSERVA TUS TENDENCIAS</span><h1>Estadísticas</h1><p>Resumen basado en los movimientos de tu cuenta.</p></div><ChartNoAxesCombined className="heading-art" size={34}/></div>
    <div className="statistics-filters"><label>Periodo<select value={period} onChange={(event) => { setError(''); setLoading(event.target.value !== 'custom' || Boolean(dates.from && dates.to)); setPeriod(event.target.value) }}><option value="week">Esta semana</option><option value="month">Este mes</option><option value="year">Este año</option><option value="custom">Personalizado</option></select></label>{period === 'custom' && <><label>Desde<input type="date" value={dates.from} onChange={(event) => { const from = event.target.value; setError(''); setLoading(Boolean(from && dates.to)); setDates((current) => ({ ...current, from })) }}/></label><label>Hasta<input type="date" value={dates.to} onChange={(event) => { const to = event.target.value; setError(''); setLoading(Boolean(to && dates.from)); setDates((current) => ({ ...current, to })) }}/></label></>}</div>
    {error && <div className="data-error" role="alert">{error}</div>}{period === 'custom' && (!dates.from || !dates.to) && <p className="empty-copy">Elige las fechas inicial y final para consultar el periodo.</p>}{loading ? <div className="page-loading"><span className="loading-spinner"/>Calculando estadísticas…</div> : <>
      <div className="summary-grid stats-summary"><article className="summary-card"><div className="summary-icon tone-green"><ArrowDownLeft size={18}/></div><span>Ingresos acumulados</span><strong>{money(summary?.incomeTotal)}</strong><small>Este mes: {money(summary?.monthlyIncome)} · mes anterior: {money(summary?.previousMonthIncome)}</small></article><article className="summary-card"><div className="summary-icon tone-orange"><ArrowUpRight size={18}/></div><span>Gastos acumulados</span><strong>{money(summary?.expenseTotal)}</strong><small>Este mes: {money(summary?.monthlyExpense)} · mes anterior: {money(summary?.previousMonthExpense)}</small></article><article className="summary-card"><div className="summary-icon tone-blue"><ChartNoAxesCombined size={18}/></div><span>Saldo disponible</span><strong>{money(summary?.balance)}</strong></article></div>
      <div className="statistics-chart-grid"><article className="finance-panel chart-panel stats-wide"><div className="panel-heading"><div><h2>Ingresos y gastos</h2><p>{periodNames[period]}: importes agrupados según el rango</p></div></div>{charts?.monthly?.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={charts.monthly}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)"/><XAxis dataKey="month" tick={{ fontSize: 10 }}/><YAxis tick={{ fontSize: 10 }} tickFormatter={(value) => `$${Math.round(value / 1000)}k`}/><Tooltip formatter={(value) => money(value)}/><Area type="monotone" dataKey="income" name="Ingresos" stroke="#2563eb" fill="#2563eb22"/><Area type="monotone" dataKey="expense" name="Gastos" stroke="#60a5fa" fill="#60a5fa22"/></AreaChart></ResponsiveContainer></div> : <div className="chart-empty">No hay movimientos en este periodo. Cuando registres ingresos o gastos, aparecerán aquí.</div>}</article>
        <article className="finance-panel chart-panel stats-wide"><div className="panel-heading"><div><h2>Evolución del saldo</h2><p>Saldo acumulado al final de cada día con movimientos</p></div></div>{charts?.balance?.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={charts.balance}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)"/><XAxis dataKey="day" tick={{ fontSize: 10 }}/><YAxis tick={{ fontSize: 10 }} tickFormatter={(value) => `$${Math.round(value / 1000)}k`}/><Tooltip formatter={(value) => money(value)}/><Area type="monotone" dataKey="balance" name="Saldo acumulado" stroke="#0b2545" fill="#2563eb22"/></AreaChart></ResponsiveContainer></div> : <div className="chart-empty">Aún no hay datos para mostrar la evolución del saldo.</div>}</article>
        <article className="finance-panel stats-categories"><div className="panel-heading"><div><h2>Gastos por categoría</h2><p>{periodNames[period]}</p></div></div>{charts?.categories?.length ? charts.categories.map((item, index) => <div className="stat-category" key={item.categoryId}><span>{item.category}</span><i><b style={{ width: `${Math.max(3, item.amount / charts.categories[0].amount * 100)}%`, background: ['#2563eb','#60a5fa','#0b2545','#38bdf8'][index % 4] }}/></i><strong>{money(item.amount)}</strong></div>) : <p className="empty-copy">Sin gastos registrados para este periodo.</p>}</article>
        <article className="finance-panel chart-panel"><div className="panel-heading"><div><h2>Progreso de ahorro</h2><p>Aportaciones acumuladas en tus metas</p></div></div>{charts?.savings?.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={charts.savings} layout="vertical" margin={{ left: 4, right: 14 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--line)"/><XAxis type="number" tick={{ fontSize: 10 }}/><YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10 }}/><Tooltip formatter={(value) => money(value)}/><Bar dataKey="currentAmount" name="Acumulado" fill="#2563eb"/><Bar dataKey="targetAmount" name="Objetivo" fill="#bfdbfe"/></BarChart></ResponsiveContainer></div> : <div className="chart-empty">Crea una meta de ahorro para consultar su progreso.</div>}</article></div>
    </>}</div>
}
