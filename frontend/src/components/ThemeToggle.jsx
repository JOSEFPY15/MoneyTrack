export default function ThemeToggle({ theme, onChange }) {
  const dark = theme === 'dark'
  return <button className="theme-toggle" type="button" onClick={() => onChange(dark ? 'light' : 'dark')} aria-label={`Cambiar a modo ${dark ? 'claro' : 'oscuro'}`} title={`Modo ${dark ? 'oscuro' : 'claro'}`}>
    <span aria-hidden="true">{dark ? '☼' : '◐'}</span><span className="theme-label">{dark ? 'Claro' : 'Oscuro'}</span>
  </button>
}
