const privacySections = [
  ['Datos tratados en desarrollo', 'La versión de desarrollo permite registrar nombre, correo y contraseña (se almacena un hash bcrypt, no la contraseña legible), además de movimientos, presupuestos, metas y aportaciones que la persona introduzca. Estos datos se guardan en la base MySQL configurada para esa instalación. El producto no conecta con bancos, no solicita credenciales bancarias ni ejecuta pagos. El formulario de contacto solo valida en el navegador; no transmite ni almacena mensajes.'],
  ['Finalidades', 'La información de cuenta se utiliza para crear y autenticar el acceso. Los datos financieros introducidos se usan para mostrar movimientos, presupuestos, metas, resúmenes y gráficas de esa cuenta. Los controles de acceso y las sesiones se usan para proteger el espacio personal.'],
  ['Almacenamiento y conservación', 'Esta entrega no está desplegada como servicio público y no tiene proveedor externo de producción ni calendario de conservación definido. En desarrollo, la información persiste en la instancia MySQL configurada y no hay una función de eliminación de cuenta. No ingreses información financiera real hasta que se publiquen responsable, proveedor, conservación y procedimiento de eliminación.'],
  ['Derechos y solicitudes', 'El canal y el procedimiento para solicitar acceso, corrección o eliminación aún deben definirse y publicarse por la persona responsable antes de habilitar el servicio públicamente.'],
  ['Responsable y contacto', 'La identidad y los datos de contacto de la entidad responsable aún deben incorporarse por el titular del proyecto. No se atribuye este aviso a una empresa o persona jurídica no identificada.'],
]
const termsSections = [
  ['Alcance actual', 'MoneyTrack organiza información de finanzas personales. No es una institución financiera, no se conecta con bancos, no custodia fondos, no ejecuta pagos ni ofrece asesoría financiera.'],
  ['Cuenta y acceso', 'El proyecto incluye registro e inicio de sesión para su entorno de desarrollo. Antes de ofrecer cuentas públicamente, la persona responsable debe completar estas condiciones y publicar instrucciones de uso, soporte y cierre de cuenta.'],
  ['Información demostrativa', 'Las cifras, gráficas y vistas señaladas como ilustrativas se muestran únicamente para explicar el diseño. No representan saldos, rendimientos ni resultados de usuarios reales.'],
  ['Uso del sitio', 'Quienes visiten el sitio deben utilizarlo de manera lícita y abstenerse de interferir con su disponibilidad o seguridad. Las condiciones completas se actualizarán antes de habilitar el servicio.'],
  ['Vigencia y contacto', 'Este texto es una estructura informativa preliminar, no asesoría jurídica. La persona responsable del proyecto deberá revisarlo y completar identidad, jurisdicción, fechas y mecanismos de contacto antes de publicarlo como documento definitivo.'],
]

export default function Legal({ type }) {
  const privacy = type === 'privacy'
  const sections = privacy ? privacySections : termsSections
  return <section className="content-page legal-page"><span className="section-label">INFORMACIÓN DEL SITIO</span><h1>{privacy ? <>Aviso de<br/><span>privacidad.</span></> : <>Términos de<br/><span>uso.</span></>}</h1><p className="legal-intro">Documento preliminar para el proyecto MoneyTrack. Debe ser completado y revisado por la persona responsable antes de su publicación definitiva. No constituye asesoría jurídica.</p><div className="legal-content">{sections.map(([title, body], index) => <article key={title}><span>0{index + 1}</span><div><h2>{title}</h2><p>{body}</p></div></article>)}</div></section>
}
