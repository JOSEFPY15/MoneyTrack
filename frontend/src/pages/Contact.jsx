import { useState } from 'react'
const initialForm = { name: '', email: '', subject: '', message: '' }
export default function Contact() {
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState('')
  const [statusType, setStatusType] = useState('success')
  function update(event) { setForm({ ...form, [event.target.name]: event.target.value }); setStatus('') }
  function submit(event) {
    event.preventDefault()
    if (!event.currentTarget.reportValidity()) {
      setStatusType('error')
      setStatus('Revisa los campos marcados y completa la información solicitada.')
      return
    }
    setStatusType('success')
    setStatus('Tus datos se validaron correctamente. El envío estará disponible cuando se conecte un servicio de contacto; no se envió ningún mensaje.')
  }
  return <section className="content-page"><span className="section-label">HABLEMOS</span><h1>Estamos para<br/><span>escucharte.</span></h1><p>Comparte una pregunta, idea o comentario sobre MoneyTrack.</p><form className="contact-form" onSubmit={submit} noValidate><label>Nombre<input name="name" value={form.name} onChange={update} placeholder="¿Cómo te llamas?" autoComplete="name" minLength="2" maxLength="80" required /></label><label>Correo electrónico<input name="email" value={form.email} onChange={update} type="email" placeholder="nombre@correo.com" autoComplete="email" maxLength="160" required /></label><label>Asunto<input name="subject" value={form.subject} onChange={update} placeholder="Motivo de tu mensaje" minLength="3" maxLength="120" required /></label><label>Mensaje<textarea name="message" value={form.message} onChange={update} rows="5" placeholder="Cuéntanos un poco más..." minLength="10" maxLength="2000" required /></label><button className="button button-primary" type="submit">Revisar mensaje <span>↗</span></button>{status && <p className={`form-status ${statusType === 'error' ? 'is-error' : ''}`} role="status">{status}</p>}<small>El formulario valida los campos localmente. No transmite ni almacena tus datos.</small></form></section>
}
