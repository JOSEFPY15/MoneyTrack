const privacySections = [
  ['Datos tratados', 'MoneyTrack procesa datos de cuenta (nombre, correo y contraseña almacenada como hash), así como los movimientos, presupuestos, metas y aportaciones que agregues. Estos datos se guardan en la base MySQL configurada para el servicio. El producto no conecta con bancos, no solicita credenciales bancarias ni ejecuta pagos.'],
  ['Formulario de contacto y servicios externos', 'Si envías una consulta, el formulario transmite tu nombre, correo electrónico, tema, mensaje y aceptación del aviso a Formspree para gestionar el envío. MoneyTrack no guarda esos mensajes en su base de datos; Formspree los procesa conforme a sus propias condiciones y políticas de conservación. La Galería también incluye un video de YouTube, que puede solicitar contenido a Google cuando se carga o reproduce. No incluyas contraseñas ni información financiera sensible en estos servicios.'],
  ['Finalidades', 'La información de cuenta se utiliza para crear y autenticar el acceso. Los datos financieros introducidos se usan para mostrar movimientos, presupuestos, metas, resúmenes y gráficas de esa cuenta. Los controles de acceso y las sesiones se usan para proteger el espacio personal.'],
  ['Almacenamiento y conservación', 'Los datos de cuenta y finanzas se guardan en la base MySQL asociada con el servicio. MoneyTrack no publica todavía un plazo de conservación ni ofrece un mecanismo automatizado para que cada persona elimine su cuenta. La persona responsable debe completar y publicar esos detalles.'],
  ['Derechos y solicitudes', 'El canal y el procedimiento para solicitar acceso, corrección o eliminación aún deben definirse y publicarse por la persona responsable antes de habilitar el servicio públicamente.'],
  ['Responsable y contacto', 'La identidad y los datos de contacto de la entidad responsable aún deben incorporarse por el titular del proyecto. No se atribuye este aviso a una empresa o persona jurídica no identificada.'],
]
const termsSections = [
  ['Alcance actual', 'MoneyTrack organiza información de finanzas personales. No es una institución financiera, no se conecta con bancos, no custodia fondos, no ejecuta pagos ni ofrece asesoría financiera.'],
  ['Cuenta y acceso', 'El sitio ofrece registro e inicio de sesión para un espacio financiero personal. Cada persona debe mantener la confidencialidad de sus credenciales y proporcionar información que tenga derecho a registrar.'],
  ['Información demostrativa', 'Las cifras, gráficas y vistas señaladas como ilustrativas se muestran únicamente para explicar el diseño. No representan saldos, rendimientos ni resultados de usuarios reales.'],
  ['Uso del sitio', 'Quienes visiten el sitio deben utilizarlo de manera lícita y abstenerse de interferir con su disponibilidad o seguridad. Las condiciones completas se actualizarán antes de habilitar el servicio.'],
  ['Vigencia y contacto', 'Este texto es una estructura informativa preliminar, no asesoría jurídica. La persona responsable del proyecto deberá revisarlo y completar identidad, jurisdicción, fechas y mecanismos de contacto antes de publicarlo como documento definitivo.'],
]

export default function Legal({ type }) {
  const privacy = type === 'privacy'
  const sections = privacy ? privacySections : termsSections
  return <section id={privacy ? 'aviso-privacidad' : 'terminos-de-uso'} className="content-page legal-page"><span className="section-label">INFORMACIÓN DEL SITIO</span><h1>{privacy ? <>Aviso de<br/><span>privacidad.</span></> : <>Términos de<br/><span>uso.</span></>}</h1><p className="legal-intro">Documento informativo del proyecto MoneyTrack. Debe ser completado y revisado por la persona responsable antes de su publicación definitiva. No constituye asesoría jurídica.</p><div className="legal-content">{sections.map(([title, body], index) => <article key={title}><span>0{index + 1}</span><div><h2>{title}</h2><p>{body}</p></div></article>)}</div></section>
}
