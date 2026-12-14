import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

export default function PublicId({ value }) {
  const [copied, setCopied] = useState(false)
  if (!value) return null
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch { setCopied(false) }
  }
  return <span className="public-id"><code>{value}</code><button type="button" aria-label={`Copiar ${value}`} title="Copiar identificador" onClick={copy}>{copied ? <Check size={13}/> : <Copy size={13}/>}</button></span>
}
