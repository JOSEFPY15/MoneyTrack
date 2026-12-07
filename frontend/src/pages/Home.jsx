import { Link } from 'react-router-dom'
const expenses = [
  { name: 'Vivienda', amount: '$8,400', percent: 58, color: 'navy', icon: '⌂' },
  { name: 'Alimentación', amount: '$3,250', percent: 36, color: 'blue', icon: '◉' },
  { name: 'Transporte', amount: '$1,480', percent: 23, color: 'sky', icon: '↗' },
]

function DashboardPreview() {
  return <div className="preview-wrap" aria-label="Vista ilustrativa del panel MoneyTrack">
    <div className="preview-orbit orbit-one"></div><div className="preview-orbit orbit-two"></div>
    <div className="preview-card">
      <div className="preview-top"><div><span className="eyebrow">VISTA GENERAL</span><h3>Tu espacio financiero</h3></div><span className="preview-dots">•••</span></div>
      <div className="balance-card"><div><span>Balance disponible</span><span className="balance-eye">◉</span></div><strong>$24,680<span>.00</span></strong><small className="positive">↗ 12.8% <span>respecto al mes anterior</span></small>
        <div className="chart" aria-hidden="true"><div className="chart-y"><i>$30k</i><i>$20k</i><i>$10k</i></div><svg viewBox="0 0 480 118" preserveAspectRatio="none"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4c83fa" stopOpacity=".23"/><stop offset="1" stopColor="#4c83fa" stopOpacity="0"/></linearGradient></defs><path d="M0 86 C28 82 34 71 62 76 S104 62 126 68 S169 82 192 58 S229 64 250 49 S290 59 315 37 S354 49 372 31 S414 40 438 17 S465 28 480 8 L480 118 L0 118Z" fill="url(#chartFill)"/><path d="M0 86 C28 82 34 71 62 76 S104 62 126 68 S169 82 192 58 S229 64 250 49 S290 59 315 37 S354 49 372 31 S414 40 438 17 S465 28 480 8" fill="none" stroke="#3876f6" strokeWidth="3" strokeLinecap="round"/></svg><div className="chart-x"><i>01 Jun</i><i>08 Jun</i><i>15 Jun</i><i>22 Jun</i><i>30 Jun</i></div></div>
      </div>
      <div className="preview-expenses"><div className="expense-heading"><strong>Gastos por categoría</strong><span>Este mes⌄</span></div>{expenses.map((item) => <div className="expense-row" key={item.name}><span className={`expense-icon ${item.color}`}>{item.icon}</span><span className="expense-name">{item.name}<i><b className={item.color} style={{ width: `${item.percent}%` }}></b></i></span><strong>{item.amount}</strong></div>)}</div>
    </div>
    <div className="float-note note-saving"><span>✦</span><div><small>Meta de ahorro</small><strong>¡Vas muy bien!</strong><i><b></b></i></div><strong className="note-percent">68%</strong></div>
    <div className="float-note note-safe"><span>✓</span><div><strong>Todo en orden</strong><small>Tus finanzas, bajo control</small></div></div>
    <span className="preview-caption">Vista ilustrativa · datos de ejemplo</span>
  </div>
}

export default function Home() {
  return <div className="home-page">
    <section className="hero-section section-container">
      <div className="hero-copy"><span className="hero-kicker"><i></i> TU DINERO, CON DIRECCIÓN</span><h1>Una relación más clara <span>con tu dinero.</span></h1><p>Organiza tus ingresos, entiende tus gastos y avanza hacia tus metas con una experiencia financiera hecha para ti.</p><div className="hero-actions"><Link className="button button-primary" to="/register">Comienza ahora <span aria-hidden="true">↗</span></Link><Link className="text-link" to="/services"><span className="play-icon">▶</span> Conoce cómo funciona</Link></div><div className="trust-row"><div className="trust-icon">⌁</div><span>Una visión completa.<br/><strong>Decisiones más conscientes.</strong></span><i></i><div className="trust-icon trust-shield">◇</div><span>Tu información, <strong>siempre protegida.</strong></span></div></div>
      <DashboardPreview />
    </section>
    <section className="value-strip"><div className="section-container value-grid"><div><span className="value-symbol">◷</span><span><strong>Todo en un solo lugar</strong><small>Una vista clara de tus movimientos</small></span></div><div><span className="value-symbol">⌁</span><span><strong>Hábitos que te acercan</strong><small>Pequeños pasos, grandes cambios</small></span></div><div><span className="value-symbol">◇</span><span><strong>Diseñado para tu tranquilidad</strong><small>Tu información es solo tuya</small></span></div></div></section>
    <section className="intro-section section-container"><div className="section-label">MENOS RUIDO, MÁS CLARIDAD</div><h2>El primer paso hacia tus metas<br/>es entender <span>tu presente.</span></h2><p>MoneyTrack reúne lo esencial para que tomes decisiones con confianza, a tu ritmo y con una perspectiva más completa.</p><Link className="text-link blue-link" to="/about">Descubre nuestra propuesta <span>→</span></Link></section>
    <section className="home-cta"><div><span className="section-label">TU PRÓXIMO PASO EMPIEZA AQUÍ</span><h2>Haz espacio para lo que<br/>realmente importa.</h2><p>Construye una relación más tranquila y consciente con tu dinero.</p></div><Link className="button button-light" to="/register">Conoce MoneyTrack <span>↗</span></Link><div className="cta-decoration" aria-hidden="true">M</div></section>
  </div>
}
