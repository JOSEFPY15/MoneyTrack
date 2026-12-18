import { Link } from 'react-router-dom'

const galleryImages = [
  { src: '/images/moneytrack-planning.svg', alt: 'Libreta de presupuesto con gastos por categoría y una calculadora', title: 'Planea tus gastos', body: 'Un plan sencillo te ayuda a darle un propósito a cada peso.' },
  { src: '/images/moneytrack-saving.svg', alt: 'Alcancía azul junto a monedas y una planta en crecimiento', title: 'Construye el hábito de ahorrar', body: 'Las aportaciones pequeñas y constantes también suman.' },
  { src: '/images/moneytrack-growth.svg', alt: 'Gráfica ascendente que representa el avance hacia una meta de ahorro', title: 'Observa tu progreso', body: 'Revisar tus avances te permite ajustar tus objetivos a tiempo.' },
]

const tools = [
  ['Ingresos y gastos', 'Registra, busca y modifica movimientos para entender a dónde va tu dinero.'],
  ['Presupuestos', 'Define límites por categoría y compara lo planeado con tus gastos.'],
  ['Metas de ahorro', 'Crea objetivos y consulta el avance de tus aportaciones.'],
  ['Estadísticas', 'Revisa resúmenes y tendencias de los registros de tu cuenta.'],
]

export default function Gallery() {
  return <section className="content-page gallery-page">
    <span className="section-label">IDEAS PARA ORGANIZAR TU DINERO</span>
    <h1>Pequeños hábitos,<br/><span>más claridad.</span></h1>
    <p>Aprende por qué conviene planear, revisar tus gastos y dar seguimiento a tus metas.</p>
    <nav className="gallery-jump-links" aria-label="Secciones de la galería">
      <a href="#inspiracion">Inspiración</a><a href="#video-finanzas">Video educativo</a><a href="#herramientas">Herramientas</a>
    </nav>

    <section id="inspiracion" className="gallery-content-section" aria-labelledby="inspiracion-title">
      <div className="gallery-section-heading"><span className="section-label">INSPIRACIÓN</span><h2 id="inspiracion-title">Ideas que hacen visible tu avance</h2><p>Ilustraciones originales de planificación, ahorro y seguimiento de metas.</p></div>
      <div className="gallery-image-grid">{galleryImages.map((image) => <figure className="gallery-image-card" key={image.src}>
        <img src={image.src} alt={image.alt} width="960" height="640" loading="lazy" />
        <figcaption><h3>{image.title}</h3><p>{image.body}</p></figcaption>
      </figure>)}</div>
    </section>

    <section id="video-finanzas" className="gallery-content-section video-section" aria-labelledby="video-title">
      <div className="gallery-section-heading"><span className="section-label">APRENDE A TU RITMO</span><h2 id="video-title">¿Por qué es importante administrar tu dinero?</h2><p>Este video presenta conceptos de educación financiera y el valor de tomar decisiones informadas.</p></div>
      <div className="video-frame-wrap"><iframe
        src="https://www.youtube-nocookie.com/embed/c0pEdT9A_Bc"
        title="¿Qué es la educación financiera y por qué es importante? — Bankinter"
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      /></div>
      <p className="video-source">Video de educación financiera de <a href="https://www.bankinter.com/blog/lo-ultimo/educacion-financiera-que-es" target="_blank" rel="noreferrer">Bankinter</a> · <a href="https://www.youtube.com/watch?v=c0pEdT9A_Bc" target="_blank" rel="noreferrer">Abrir en YouTube</a></p>
    </section>

    <section id="herramientas" className="gallery-content-section tools-section" aria-labelledby="tools-title">
      <div className="gallery-section-heading"><span className="section-label">EN MONEYTRACK</span><h2 id="tools-title">Herramientas para el día a día</h2><p>Un resumen de las opciones disponibles en tu espacio financiero.</p></div>
      <div className="gallery-table-wrap"><table className="gallery-tools-table"><caption>Qué puedes organizar con MoneyTrack</caption><thead><tr><th scope="col">Herramienta</th><th scope="col">Cómo te ayuda</th></tr></thead><tbody>{tools.map(([name, description]) => <tr key={name}><th scope="row">{name}</th><td>{description}</td></tr>)}</tbody></table></div>
      <Link className="button button-primary gallery-cta" to="/register">Empieza a organizarte <span aria-hidden="true">↗</span></Link>
    </section>
  </section>
}
