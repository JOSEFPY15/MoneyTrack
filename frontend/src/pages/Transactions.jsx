import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { api } from '../services/api.js'
import { localDateString } from '../utils/date.js'
import PublicId from '../components/PublicId.jsx'

const today = () => localDateString()
const PAGE_SIZE = 20
const initial = () => ({ type: 'expense', amount: '', categoryId: '', transactionDate: today(), description: '' })
const money = (value) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value || 0))

export default function Transactions({ history = false }) {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [filters, setFilters] = useState(() => { const params = new URLSearchParams(window.location.search); return { type: '', categoryId: params.get('categoryId') || '', from: '', to: '', search: '', publicId: params.get('publicId') || '' } })
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [form, setForm] = useState(initial())
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value))
      params.set('limit', String(PAGE_SIZE)); params.set('offset', String(page * PAGE_SIZE))
      const [tx, cats] = await Promise.all([api(`/api/transactions?${params}`), api('/api/transactions/categories')])
      setItems(tx.transactions); setTotal(Number(tx.total ?? tx.transactions.length)); setCategories(cats.categories)
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }, [filters, page])

  useEffect(() => { const timer = setTimeout(load, 180); return () => clearTimeout(timer) }, [load])
  function openNew() { setEditing(null); setForm(initial()); setShowForm(true); setNotice('') }
  function openEdit(item) { setEditing(item.id); setForm({ type: item.type, amount: item.amount, categoryId: item.categoryId, transactionDate: String(item.transactionDate).slice(0,10), description: item.description || '' }); setShowForm(true); setNotice('') }
  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })) }
  function changeFilter(name, value) { setFilters((current) => ({ ...current, [name]: value })); setPage(0) }

  async function submit(event) {
    event.preventDefault(); setSaving(true); setError(''); setNotice('')
    try {
      const path = editing ? `/api/transactions/${editing}` : '/api/transactions'
      const result = await api(path, { method: editing ? 'PUT' : 'POST', body: JSON.stringify({ ...form, amount: Number(form.amount), categoryId: Number(form.categoryId) }) })
      setShowForm(false); setNotice(editing ? 'Movimiento actualizado.' : `Movimiento registrado con ID ${result.transaction.publicId}.`); await load()
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  async function remove(id) {
    if (!window.confirm('¿Eliminar este movimiento? Esta acción no se puede deshacer.')) return
    try { await api(`/api/transactions/${id}`, { method: 'DELETE' }); setNotice('Movimiento eliminado.'); await load() }
    catch (err) { setError(err.message) }
  }

  const visibleCategories = categories.filter((category) => category.type === form.type)
  return <div className="finance-page"><div className="page-heading"><div><span className="auth-kicker">TU ACTIVIDAD FINANCIERA</span><h1>{history ? 'Historial' : 'Movimientos'}</h1><p>{history ? 'Consulta y filtra las operaciones de tu cuenta.' : 'Registra y organiza tus ingresos y gastos.'}</p></div>{!history && <button className="button button-primary" onClick={openNew}><Plus size={16}/> Nuevo movimiento</button>}</div>
    {error && <div className="data-error" role="alert">{error}<button onClick={() => setError('')} aria-label="Cerrar">×</button></div>}{notice && <div className="data-notice" role="status">{notice}</div>}
    {filters.publicId && <div className="data-notice">Filtrando por identificador {filters.publicId}<button type="button" className="text-link" onClick={() => { const next = { ...filters, publicId: '' }; setFilters(next); window.history.replaceState({}, '', '/app/transactions') }}>Quitar filtro</button></div>}
    <section className="finance-panel filters-panel"><label className="search-field"><Search size={16}/><input aria-label="Buscar movimientos por ID o descripción" placeholder="Buscar por ID o descripción…" value={filters.search} onChange={(event) => changeFilter('search', event.target.value)}/></label><select aria-label="Filtrar por tipo" value={filters.type} onChange={(event) => changeFilter('type', event.target.value)}><option value="">Todos los tipos</option><option value="income">Ingresos</option><option value="expense">Gastos</option></select><select aria-label="Filtrar por categoría" value={filters.categoryId} onChange={(event) => changeFilter('categoryId', event.target.value)}><option value="">Todas las categorías</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.publicId} · {category.name}</option>)}</select><input aria-label="Desde" type="date" value={filters.from} onChange={(event) => changeFilter('from', event.target.value)}/><input aria-label="Hasta" type="date" value={filters.to} onChange={(event) => changeFilter('to', event.target.value)}/></section>
    <section className="finance-panel">{loading ? <div className="page-loading"><span className="loading-spinner"/>Cargando movimientos…</div> : items.length ? <div className="table-scroll"><table className="finance-table"><thead><tr><th>ID</th><th>Descripción</th><th>Categoría</th><th>Fecha</th><th>Tipo</th><th className="amount-cell">Importe</th>{!history && <th>Acciones</th>}</tr></thead><tbody>{items.map((item) => <tr key={item.id}><td><PublicId value={item.publicId}/></td><td>{item.description || '—'}</td><td>{item.category}</td><td>{new Date(`${String(item.transactionDate).slice(0,10)}T12:00:00`).toLocaleDateString('es-MX')}</td><td><span className={`type-pill ${item.type}`}>{item.type === 'income' ? 'Ingreso' : 'Gasto'}</span></td><td className={`amount-cell ${item.type}`}>{item.type === 'income' ? '+' : '−'}{money(item.amount)}</td>{!history && <td><div className="row-actions"><button aria-label="Editar movimiento" onClick={() => openEdit(item)}><Pencil size={15}/></button><button aria-label="Eliminar movimiento" onClick={() => remove(item.id)}><Trash2 size={15}/></button></div></td>}</tr>)}</tbody></table></div> : <div className="empty-state"><span>No hay movimientos en este filtro</span><p>Cuando registres ingresos o gastos, los verás aquí.</p>{!history && <button className="button button-primary" onClick={openNew}><Plus size={15}/> Registrar movimiento</button>}</div>}</section>
    {!loading && total > 0 && <nav className="pagination" aria-label="Paginación de movimientos"><span role="status" aria-live="polite">Mostrando {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} de {total}</span><div><button type="button" className="button button-secondary" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}>Anterior</button><span>Página {page + 1} de {Math.ceil(total / PAGE_SIZE)}</span><button type="button" className="button button-secondary" disabled={(page + 1) * PAGE_SIZE >= total} onClick={() => setPage((current) => current + 1)}>Siguiente</button></div></nav>}
    {showForm && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false) }}><section className="finance-modal" role="dialog" aria-modal="true" aria-labelledby="transaction-title"><div className="modal-heading"><h2 id="transaction-title">{editing ? 'Editar movimiento' : 'Nuevo movimiento'}</h2><button aria-label="Cerrar" onClick={() => setShowForm(false)}><X size={18}/></button></div><form className="data-form" onSubmit={submit}><label>Tipo<select name="type" value={form.type} onChange={(event) => { change(event); setForm((current) => ({ ...current, type: event.target.value, categoryId: '' })) }}><option value="expense">Gasto</option><option value="income">Ingreso</option></select></label><label>Importe<input name="amount" type="number" min="0.01" step="0.01" required value={form.amount} onChange={change} placeholder="0.00"/></label><label>Categoría<select name="categoryId" value={form.categoryId} onChange={change} required><option value="">Selecciona una categoría</option>{visibleCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Fecha<input name="transactionDate" type="date" required value={form.transactionDate} onChange={change}/></label><label className="form-wide">Descripción (opcional)<input name="description" maxLength="255" value={form.description} onChange={change} placeholder="Agrega un detalle"/></label>{error && <p className="auth-message error form-wide" role="alert">{error}</p>}<div className="form-actions form-wide"><button type="button" className="button button-secondary" onClick={() => setShowForm(false)}>Cancelar</button><button className="button button-primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar movimiento'}</button></div></form></section></div>}
  </div>
}
