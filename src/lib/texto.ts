/** Sin tildes, mayúsculas ni signos: para buscar y comparar. */
export const normalizar = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

const VACIAS = new Set(['te', 'tes', 'infusion', 'de', 'del', 'la', 'el', 'los', 'las', 'con', 'y', 'a', 'al'])
/** Palabras que distinguen un té: "Té de limón" → limon. */
export function claves(nombre: string): string[] {
  const todas = normalizar(nombre).split(' ').filter(Boolean), utiles = todas.filter(p => !VACIAS.has(p))
  return utiles.length ? utiles : todas
}

/** "4,50 €" → 4.5 · vacío → null · si no se entiende → undefined */
export function leerPrecio(s: string): number | null | undefined {
  const t = s.replace(/€|\s/g, '').replace(',', '.')
  if (!t) return null
  return /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : undefined
}
const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
export const escribirPrecio = (n: number) => euros.format(n)

/** Saca el enlace de lo que se pegue (también del texto que comparte Amazon) y le quita el rastreo. Solo http(s). */
export function leerEnlace(s: string): string | null {
  const m = s.match(/https?:\/\/[^\s<>"]+/i)?.[0] ?? (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s.trim()) ? 'https://' + s.trim() : null)
  if (!m) return null
  let u: URL
  try { u = new URL(m.replace(/[.,;)]+$/, '')) } catch { return null }
  if (/(^|\.)amazon\.[a-z.]+$/.test(u.hostname)) {
    const asin = u.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?=\/|$)/i)?.[1]
    if (asin) return `https://${u.hostname}/dp/${asin.toUpperCase()}`
  }
  for (const k of [...u.searchParams.keys()]) if (/^(utm_.*|fbclid|gclid)$/i.test(k)) u.searchParams.delete(k)
  return u.href
}
/** Nombre de la tienda a partir del enlace: "Amazon", "teashop.com". */
export function tiendaDe(enlace: string): string {
  try {
    const h = new URL(enlace).hostname.replace(/^www\./, '')
    return /(^|\.)(amazon\.[a-z.]+|amzn\.[a-z]+|a\.co)$/.test(h) ? 'Amazon' : h
  } catch { return '' }
}
