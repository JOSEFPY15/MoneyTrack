import { useCallback, useEffect, useState } from 'react'
import { Pencil, Search, ShieldCheck, Trash2, UserRound, X } from 'lucide-react'
import { api } from '../services/api.js'
import { useAuth } from '../hooks/useAuth.js'
import { Navigate } from 'react-router-dom'
import PublicId from '../components/PublicId.jsx'

const money = (amount) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(amount || 0))
const emptyTransaction = () => ({ type: 'income', amount: '', categoryId: '', transactionDate: new Date().toISOString().slice(0, 10), description: '' })

export default function Admin() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [users, setUsers] = useState([])
  const [selected, setSelected] = useState(null)
  const [profile, setProfile] = useState({ name: '', email: '' })
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyTransaction())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadUsers = useCallback(async () => {
    setLoading(true); setError('')
    try { const result = await api(`/api/admin/users?search=${encodeURIComponent(search)}&limit=100`); setUsers(result.users) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }, [search])

  const loadDetails = useCallback(async (user) => {
    setSelected(user); setProfile({ name: user.name, email: user.email }); setError('')
    try {
      const [tx, cats] = await Promise.all([
        api(`/api/admin/users/${user.id}/transactions?limit=100`),
        api(`/api/admin/users/${user.id}/categories`),
      ])
      setItems(tx.transactions); setCategories(cats.categories)
    } catch (err) { setError(err.message); setItems([]); setCategories([]) }
  }, [])

  useEffect(() => { if (!user?.isAdmin) return; const timer = setTimeout(loadUsers, 150); return () => clearTimeout(timer) }, [loadUsers, user?.isAdmin])

  async function saveProfile(event) {
    event.preventDefault(); setError(''); setNotice('')
    try {
      const { user } = await api(`/api/admin/users/${selected.id}`, { method: 'PUT', body: JSON.stringify(profile) })
      setSelected((current) => ({ ...current, ...user })); setUsers((current) => current.map((entry) => entry.id === user.id ? { ...entry, ...user } : entry)); setNotice('Datos del usuario actualizados.')
    } catch (err) { setError(err.message) }
  }

  async function deleteUser() {
    if (!window.confirm(`Vas a eliminar la cuenta de ${selected.name} y todos sus movimientos, presupuestos y metas. Esta acción no se puede deshacer. ¿Continuar?`)) return
    setError(''); setNotice('')
    try {
      await api(`/api/admin/users/${selected.id}`, { method: 'DELETE' }); setSelected(null); setItems([]); setNotice('La cuenta y sus datos asociados fueron eliminados.'); await loadUsers()
    } catch (err) { setError(err.message) }
  }

  function editTransaction(item) {
    setEditing(item.id)
    setForm({ type: item.type, amount: item.amount, categoryId: item.categoryId, transactionDate: String(item.transactionDate).slice(0, 10), description: item.description || '' })
    setError('')
  }

  async function saveTransaction(event) {
    event.preventDefault(); setError('')
    try {
      await api(`/api/admin/users/${selected.id}/transactions/${editing}`, { method: 'PUT', body: JSON.stringify({ ...form, amount: Number(form.amount), categoryId: Number(form.categoryId) }) })
      const { transactions: refreshed } = await api(`/api/admin/users/${selected.id}/transactions?limit=100`); setItems(refreshed); setEditing(null); setNotice('Movimiento actualizado.')
    } catch (err) { setError(err.message) }
  }

  async function deleteTransaction(item) {
    if (!window.confirm(`¿Eliminar el movimiento “${item.description || (item.type === 'income' ? 'Ingreso' : 'Gasto')}” por ${money(item.amount)}?`)) return
    setError('')
    try {
      await api(`/api/admin/users/${selected.id}/transactions/${item.id}`, { method: 'DELETE' }); setItems((current) => current.filter((entry) => entry.id !== item.id)); setNotice('Movimiento eliminado.')
    } catch (err) { setError(err.message) }
  }

  const categoryOptions = categories.filter((category) => category.type === form.type)
  if (!user?.isAdmin) return <Navigate to="/app/dashboard" replace />
  return <div className="finance-page">
    <div className="page-heading"><div><span className="auth-kicker">GESTIÓN DEL SISTEMA</span><h1>Administrador</h1><p>Busca cuentas y administra los datos de usuarios y sus movimientos.</p></div><ShieldCheck className="heading-art" size={34}/></div>
    {error && <div className="data-error" role="alert">{error}<button onClick={() => setError('')} aria-label="Cerrar">×</button></div>}{notice && <div className="data-notice" role="status">{notice}</div>}
    <section className="finance-panel filters-panel"><label className="search-field"><Search size={16}/><input aria-label="Buscar usuarios" placeholder="Buscar por nombre o correo…" value={search} onChange={(event) => setSearch(event.target.value)}/></label><span>{users.length} cuentas</span></section>
    <section className="finance-panel"><div className="panel-heading"><h2><UserRound size={17}/> Cuentas registradas</h2></div>{loading ? <div className="page-loading"><span className="loading-spinner"/>Cargando usuarios…</div> : users.length ? <div className="table-scroll"><table className="finance-table"><thead><tr><th>Usuario</th><th>Correo</th><th>Movimientos</th><th>Registro</th><th>Acción</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td>{user.transactionCount}</td><td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString('es-MX') : '—'}</td><td><button className="button button-secondary" onClick={() => loadDetails(user)}>Ver y administrar</button></td></tr>)}</tbody></table></div> : <div className="empty-state"><span>No se encontraron cuentas</span><p>Prueba con otro nombre o correo electrónico.</p></div>}</section>
    {selected && <>
      <section className="finance-panel"><div className="panel-heading"><div><h2>Datos de {selected.name}</h2><p>Cuenta #{selected.id}</p></div><button className="button button-secondary" onClick={() => { setSelected(null); setError('') }}>Cerrar detalle</button></div><form className="data-form admin-profile-form" onSubmit={saveProfile}><label>Nombre completo<input required minLength="2" maxLength="100" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })}/></label><label>Correo electrónico<input required type="email" maxLength="150" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })}/></label><div className="form-actions form-wide"><button className="button button-primary">Guardar datos</button><button type="button" className="button button-danger" onClick={deleteUser}><Trash2 size={15}/> Eliminar cuenta y datos</button></div></form></section>
      <section className="finance-panel"><div className="panel-heading"><div><h2>Movimientos</h2><p>Ingresos y gastos registrados por este usuario.</p></div><span>{items.length} mostrados</span></div>{items.length ? <div className="table-scroll"><table className="finance-table"><thead><tr><th>ID</th><th>Descripción</th><th>Categoría</th><th>Fecha</th><th>Tipo</th><th className="amount-cell">Importe</th><th>Acciones</th></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td><PublicId value={item.publicId}/></td><td>{item.description || '—'}</td><td>{item.category}</td><td>{new Date(`${String(item.transactionDate).slice(0, 10)}T12:00:00`).toLocaleDateString('es-MX')}</td><td>{item.type === 'income' ? 'Ingreso' : 'Gasto'}</td><td className={`amount-cell ${item.type}`}>{money(item.amount)}</td><td><div className="row-actions"><button aria-label="Editar movimiento" onClick={() => editTransaction(item)}><Pencil size={15}/></button><button aria-label="Eliminar movimiento" onClick={() => deleteTransaction(item)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div> : <div className="empty-state"><span>Este usuario no tiene movimientos</span></div>}</section>
    </>}
    {editing && <div className="modal-backdrop"><section className="finance-modal" role="dialog" aria-modal="true" aria-labelledby="admin-edit-title"><div className="modal-heading"><h2 id="admin-edit-title">Editar movimiento</h2><button aria-label="Cerrar" onClick={() => setEditing(null)}><X size={18}/></button></div><form className="data-form" onSubmit={saveTransaction}><label>Tipo<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value, categoryId: '' })}><option value="income">Ingreso</option><option value="expense">Gasto</option></select></label><label>Importe<input type="number" min="0.01" step="0.01" required value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })}/></label><label>Categoría<select required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}><option value="">Selecciona una categoría</option>{categoryOptions.map((category) => <option key={category.id} value={category.id}>{category.publicId} · {category.name}</option>)}</select></label><label>Fecha<input type="date" required value={form.transactionDate} onChange={(event) => setForm({ ...form, transactionDate: event.target.value })}/></label><label className="form-wide">Descripción<input maxLength="255" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}/></label><div className="form-actions form-wide"><button type="button" className="button button-secondary" onClick={() => setEditing(null)}>Cancelar</button><button className="button button-primary">Guardar movimiento</button></div></form></section></div>}
  </div>
}
