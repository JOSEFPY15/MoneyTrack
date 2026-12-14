import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Pencil, PiggyBank, Plus, Target, Trash2 } from 'lucide-react'
import { api } from '../services/api.js'
import { localDateString } from '../utils/date.js'
import PublicId from '../components/PublicId.jsx'

const money = (value) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value || 0))
const freshGoal = () => ({ name: '', description: '', targetAmount: '', targetDate: '' })

export default function Savings() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(freshGoal())
  const [contribution, setContribution] = useState(() => ({ amount: '', contributionDate: localDateString() }))
  const [editing, setEditing] = useState(null)
  const [editingContribution, setEditingContribution] = useState(null)
  const [contributing, setContributing] = useState(null)
  const [historyGoal, setHistoryGoal] = useState(null)
  const [contributions, setContributions] = useState([])
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const currentParams = new URLSearchParams(window.location.search)
  const publicIdFilter = currentParams.get('publicId') || ''
  const linkedGoalId = Number(currentParams.get('goalId'))
  const load = useCallback(async () => {
    setLoading(true)
    try { setItems((await api(`/api/savings${publicIdFilter ? `?publicId=${encodeURIComponent(publicIdFilter)}` : ''}`)).goals) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }, [publicIdFilter])

  useEffect(() => { const timer = setTimeout(() => { void load() }, 0); return () => clearTimeout(timer) }, [load])

  useEffect(() => {
    if (linkedGoalId && items.some((goal) => goal.id === linkedGoalId) && historyGoal !== linkedGoalId) void loadHistory(linkedGoalId)
  }, [items, linkedGoalId, historyGoal])

  function openGoal(item) {
    setEditing(item?.id || null)
    setForm(item ? { name: item.name, description: item.description || '', targetAmount: item.targetAmount, targetDate: item.targetDate ? String(item.targetDate).slice(0, 10) : '' } : freshGoal())
    setContributing(null); setShow(true); setError('')
  }

  async function submitGoal(event) {
    event.preventDefault(); setSaving(true); setError('')
    try {
      const result = await api(editing ? `/api/savings/${editing}` : '/api/savings', { method: editing ? 'PUT' : 'POST', body: JSON.stringify({ ...form, targetAmount: Number(form.targetAmount), targetDate: form.targetDate || null }) })
      setShow(false); setNotice(editing ? 'Meta actualizada.' : `Meta creada con ID ${result.goal.publicId}.`); await load()
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  async function saveContribution(event) {
    event.preventDefault(); setSaving(true); setError('')
    try {
      const path = editingContribution ? `/api/savings/${contributing}/contributions/${editingContribution.id}` : `/api/savings/${contributing}/contributions`
      const result = await api(path, { method: editingContribution ? 'PUT' : 'POST', body: JSON.stringify({ ...contribution, amount: Number(contribution.amount) }) })
      setShow(false); setNotice(editingContribution ? `Aportación ${result.contribution.publicId} actualizada.` : `Aportación registrada con ID ${result.contribution.publicId}.`); await load()
      if (historyGoal === contributing) await loadHistory(contributing)
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  async function removeGoal(id) {
    if (!window.confirm('Eliminar la meta también eliminará sus aportaciones registradas. ¿Continuar?')) return
    try { await api(`/api/savings/${id}`, { method: 'DELETE' }); setNotice('Meta y aportaciones eliminadas.'); setHistoryGoal(null); await load() }
    catch (err) { setError(err.message) }
  }

  async function loadHistory(goalId) {
    setHistoryLoading(true); setError('')
    try { setContributions((await api(`/api/savings/${goalId}/contributions`)).contributions); setHistoryGoal(goalId) }
    catch (err) { setError(err.message) }
    finally { setHistoryLoading(false) }
  }

  async function reverseContribution(goalId, item) {
    if (!window.confirm(`Revertir la aportación de ${money(item.amount)}? El acumulado de la meta también disminuirá.`)) return
    try {
      await api(`/api/savings/${goalId}/contributions/${item.id}`, { method: 'DELETE' })
      setNotice('Aportación revertida y acumulado actualizado.')
      await Promise.all([load(), loadHistory(goalId)])
    } catch (err) { setError(err.message) }
  }

  return <div className="finance-page">
    <div className="page-heading"><div><span className="auth-kicker">AVANZA A TU RITMO</span><h1>Metas de ahorro</h1><p>Define objetivos personales y registra tus aportaciones.</p></div><button className="button button-primary" onClick={() => openGoal()}><Plus size={16}/> Nueva meta</button></div>
    {error && <div className="data-error" role="alert">{error}</div>}{notice && <div className="data-notice" role="status">{notice}</div>}{publicIdFilter && <div className="data-notice">Filtrando por {publicIdFilter}<button type="button" className="text-link" onClick={() => { window.location.assign('/app/savings') }}>Quitar filtro</button></div>}
    {loading ? <div className="page-loading"><span className="loading-spinner"/>Cargando metas…</div> : items.length ? <div className="savings-grid">{items.map((item) => {
      const saved = Number(item.currentAmount || item.contributed || 0); const target = Number(item.targetAmount); const percent = target > 0 ? saved / target * 100 : 0
      return <article className="finance-panel savings-card" key={item.id}>
        <div className="savings-top"><span className="summary-icon tone-violet"><Target size={19}/></span><div className="row-actions"><button aria-label="Editar meta" onClick={() => openGoal(item)}><Pencil size={15}/></button><button aria-label="Eliminar meta" onClick={() => removeGoal(item.id)}><Trash2 size={15}/></button></div></div>
        <PublicId value={item.publicId}/><h2>{item.name}</h2>{item.description && <p className="goal-description">{item.description}</p>}{item.targetDate && <span className="goal-date"><CalendarDays size={13}/>{new Date(`${String(item.targetDate).slice(0, 10)}T12:00:00`).toLocaleDateString('es-MX')}</span>}
        <div className="goal-amount"><strong>{money(saved)}</strong><span> de {money(target)}</span></div><div className="progress-track"><i style={{ width: `${Math.min(percent, 100)}%` }}/></div><div className="budget-foot"><span>Restan {money(Math.max(target - saved, 0))}</span><b>{Math.round(percent)}%</b></div>
        <div className="savings-actions"><button className="button button-secondary contribution-button" onClick={() => { setContributing(item.id); setEditing(null); setEditingContribution(null); setContribution({ amount: '', contributionDate: localDateString() }); setShow(true); setError('') }}><PiggyBank size={15}/> Registrar aportación</button><button className="text-link blue-link" onClick={() => historyGoal === item.id ? setHistoryGoal(null) : loadHistory(item.id)}>{historyGoal === item.id ? 'Ocultar historial' : 'Ver aportaciones'}</button></div>
        {historyGoal === item.id && <div className="contribution-history"><h3>Historial de aportaciones</h3>{historyLoading ? <p>Cargando historial…</p> : contributions.length ? contributions.map((entry) => <div className="contribution-row" key={entry.id}><PublicId value={entry.publicId}/><span>{new Date(`${String(entry.contributionDate).slice(0, 10)}T12:00:00`).toLocaleDateString('es-MX')}</span><strong>{money(entry.amount)}</strong><button className="text-link" onClick={() => { setContributing(item.id); setEditingContribution(entry); setContribution({ amount: entry.amount, contributionDate: String(entry.contributionDate).slice(0, 10) }); setShow(true); setError('') }}>Editar</button><button className="text-link" onClick={() => reverseContribution(item.id, entry)}>Eliminar</button></div>) : <p>Aún no hay aportaciones para esta meta.</p>}</div>}
      </article>
    })}</div> : <div className="finance-panel empty-state"><span>Tu siguiente meta puede comenzar aquí</span><p>Crea un objetivo y registra tus aportaciones cuando estés listo.</p><button className="button button-primary" onClick={() => openGoal()}><Plus size={15}/> Crear meta</button></div>}
    {show && <div className="modal-backdrop"><section className="finance-modal" role="dialog" aria-modal="true" aria-labelledby="savings-title"><div className="modal-heading"><h2 id="savings-title">{contributing ? (editingContribution ? 'Editar aportación' : 'Nueva aportación') : editing ? 'Editar meta' : 'Nueva meta'}</h2><button aria-label="Cerrar" onClick={() => setShow(false)}>×</button></div>
      {contributing ? <form className="data-form" onSubmit={saveContribution}><label>Aportación<input type="number" min="0.01" step="0.01" required value={contribution.amount} onChange={(event) => setContribution({ ...contribution, amount: event.target.value })}/></label><label>Fecha<input type="date" required value={contribution.contributionDate} onChange={(event) => setContribution({ ...contribution, contributionDate: event.target.value })}/></label>{error && <p className="auth-message error form-wide">{error}</p>}<div className="form-actions form-wide"><button type="button" className="button button-secondary" onClick={() => setShow(false)}>Cancelar</button><button className="button button-primary" disabled={saving}>{saving ? 'Guardando…' : editingContribution ? 'Guardar cambios' : 'Registrar aportación'}</button></div></form> : <form className="data-form" onSubmit={submitGoal}><label className="form-wide">Nombre de la meta<input required minLength="2" maxLength="150" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ej. Fondo de emergencia"/></label><label className="form-wide">Descripción (opcional)<textarea maxLength="500" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="¿Para qué estás ahorrando?"/></label><label>Cantidad objetivo<input type="number" min="0.01" step="0.01" required value={form.targetAmount} onChange={(event) => setForm({ ...form, targetAmount: event.target.value })}/></label><label>Fecha objetivo (opcional)<input type="date" value={form.targetDate} onChange={(event) => setForm({ ...form, targetDate: event.target.value })}/></label>{error && <p className="auth-message error form-wide">{error}</p>}<div className="form-actions form-wide"><button type="button" className="button button-secondary" onClick={() => setShow(false)}>Cancelar</button><button className="button button-primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar meta'}</button></div></form>}
    </section></div>}
  </div>
}
