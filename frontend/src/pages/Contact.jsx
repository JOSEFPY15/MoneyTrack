import { useState } from 'react'
import { Link } from 'react-router-dom'

const FORM_ENDPOINT = 'https://formspree.io/f/xnpndnwp'

export default function Contact() {
  const [submitState, setSubmitState] = useState('idle')

  async function submit(event) {
    event.preventDefault()
    setSubmitState('sending')
    const form = event.currentTarget

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) throw new Error('Formspree rechazó el envío.')
      form.reset()
      setSubmitState('success')
    } catch {
      setSubmitState('error')
    }
  }

  return <section id="contacto" className="content-page contact-page">
    <span className="section-label">FORMULARIO DE CONTACTO</span>
    <h1>Hablemos de<br/><span>MoneyTrack.</span></h1>
    <p>¿Tienes una pregunta sobre cómo organizar tus finanzas? Cuéntanos y te responderemos por correo.</p>
    <form className="contact-form" action={FORM_ENDPOINT} method="post" onSubmit={submit}>
      <label htmlFor="contact-name">Nombre o alias<input id="contact-name" name="name" type="text" placeholder="¿Cómo te llamamos?" autoComplete="name" minLength="2" maxLength="100" required /></label>
      <label htmlFor="contact-email">Correo electrónico<input id="contact-email" name="email" type="email" placeholder="tu@correo.com" autoComplete="email" maxLength="150" required /></label>
      <label htmlFor="contact-topic">¿En qué te podemos ayudar?
        <select id="contact-topic" name="topic" defaultValue="" required>
          <option value="" disabled>Elige un tema</option>
          <option>Uso de MoneyTrack</option>
          <option>Ingresos y gastos</option>
          <option>Presupuestos y metas de ahorro</option>
          <option>Cuenta y acceso</option>
          <option>Otra consulta</option>
        </select>
      </label>
      <label htmlFor="contact-message">Mensaje<textarea id="contact-message" name="message" rows="5" minLength="10" maxLength="2000" placeholder="Cuéntanos un poco más…" required /></label>
      <label className="contact-consent"><input type="checkbox" name="privacyAccepted" value="yes" required /><span>He leído el <Link to="/privacy">aviso de privacidad</Link> y acepto que se envíe mi consulta.</span></label>
      <button className="button button-primary" type="submit" disabled={submitState === 'sending'}>
        {submitState === 'sending' ? 'Enviando…' : 'Enviar consulta'} {submitState !== 'sending' && <span aria-hidden="true">↗</span>}
      </button>
      <p className={`form-status${submitState === 'error' ? ' is-error' : submitState === 'idle' ? ' is-neutral' : ''}`} aria-live="polite" role="status">
        {submitState === 'success' ? 'Listo, tu mensaje se envió correctamente.' : submitState === 'error' ? 'No se pudo enviar. Revisa tu conexión e inténtalo otra vez.' : 'No incluyas contraseñas ni información financiera sensible.'}
      </p>
      <small>El formulario transmite tu nombre, correo, tema y mensaje a Formspree para gestionar la consulta.</small>
    </form>
  </section>
}
