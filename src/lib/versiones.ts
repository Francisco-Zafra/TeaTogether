import { TIERS, type DatosTe, type DatosVersion, type Existencias, type Te, type Tier, type Version } from './tipos'
import { claves, leerEnlace, tiendaDe } from './texto'

export const TE_VACIO: DatosTe = { nombre: '', tipo: '', sabor: '' }
export const VERSION_VACIA: DatosVersion = {
  origen: 'fisica', nombre: '', tier: null, repetiria: null, leche: null, notas: '',
  tienda: '', enlace: null, existencias: 'queda',
  ingredientes: [], preparacion: '', tiempo: '', servir: null,
}

/** De lo guardado a lo que usa la app: lo que falte se rellena. */
export const leerTe = (d: Partial<Te> & { id: string }): Te => ({ ...TE_VACIO, creadoEn: 0, ...d })
export function leerVersion(d: Partial<Version> & { id: string }): Version {
  const v = { ...VERSION_VACIA, teId: '', orden: 0, miniatura: null, creadaEn: 0, ...d }, enlace = /^https?:\/\//i.test(v.tienda.trim()) ? leerEnlace(v.tienda) : null
  // Un enlace pegado en Tienda: se trata como lo que es.
  return enlace ? { ...v, origen: 'online', enlace: v.enlace ?? enlace, tienda: tiendaDe(enlace) } : v
}

export const esCasera = (v: Pick<Version, 'origen'>) => v.origen === 'casera'

// ---------- Formularios ----------
export type ErroresTe = Partial<Record<'nombre' | 'tipo', string>>
export function erroresTe(d: DatosTe): ErroresTe {
  return { ...(d.nombre.trim() ? {} : { nombre: 'Ponle un nombre' }), ...(d.tipo ? {} : { tipo: 'Elige un tipo' }) }
}
export const limpiarTe = (d: DatosTe): DatosTe => ({ nombre: d.nombre.trim(), tipo: d.tipo, sabor: d.sabor.trim() })

/** Recorta textos y vacía lo que no toca según el origen, para que no queden restos al cambiarlo. */
export function limpiarVersion(d: DatosVersion): DatosVersion {
  const comun = { origen: d.origen, nombre: d.nombre.trim(), tier: d.tier, repetiria: d.repetiria, leche: d.leche, notas: d.notas.trim() }
  if (d.origen === 'casera') {
    return {
      ...VERSION_VACIA, ...comun, existencias: null,
      ingredientes: d.ingredientes.map(i => ({ nombre: i.nombre.trim(), cantidad: i.cantidad.trim() })).filter(i => i.nombre),
      preparacion: d.preparacion.trim(), tiempo: d.tiempo.trim(), servir: d.servir,
    }
  }
  const enlace = d.origen === 'online' ? d.enlace : null
  return {
    ...VERSION_VACIA, ...comun, enlace, tienda: d.tienda.trim() || (enlace ? tiendaDe(enlace) : ''),
    existencias: d.existencias ?? 'queda',
  }
}

/** Solo lo que ha cambiado: así editar una ficha no pisa lo que el otro acabe de tocar en ella. */
export function diferencias<T extends object>(antes: T, ahora: Partial<T>): Partial<T> {
  return Object.fromEntries(Object.entries(ahora).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(antes[k as keyof T]))) as Partial<T>
}

/** Cómo se llama una versión junto a su té: "Con jengibre", "Amazon", "Casera". */
export const titulo = (v: Version) => v.nombre || (esCasera(v) ? 'Casera' : v.tienda || (v.origen === 'online' ? 'Online' : 'Tienda física'))
const TEMPERATURA = { caliente: 'caliente', fria: 'fría' }
/** Lo demás, en una línea y sin repetir el título: "Casera, 2 horas, fría" · "Tienda física". */
export function detalle(v: Version): string {
  const t = titulo(v)
  const partes = esCasera(v) ? ['Casera', v.tiempo, v.servir ? TEMPERATURA[v.servir] : ''] : [v.origen === 'fisica' ? 'Tienda física' : 'Online', v.nombre ? v.tienda : '']
  return partes.filter((p, i) => p && p !== t && partes.indexOf(p) === i).join(', ')
}
const REPETIRIA = { si: 'Lo repetiría', no: 'No lo repetiría', depende: 'Depende del día' }, LECHE = { mejor_con: 'mejor con leche', mejor_sin: 'mejor sin leche', da_igual: 'con leche o sin ella' }
/** "Lo repetiría, mejor con leche" */
export function opinion(v: Version): string {
  const s = [v.repetiria && REPETIRIA[v.repetiria], v.leche && LECHE[v.leche]].filter(Boolean).join(', ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Tés que ya están y podrían ser el mismo: "Chai" y "Té chai", "Earl Grey" y "Earl Grey de vainilla". */
export function parecidos(nombre: string, tes: Te[]): Te[] {
  const a = claves(nombre)
  if (!a.length) return []
  const igual = (t: Te) => { const b = claves(t.nombre); return b.length === a.length && a.every(p => b.includes(p)) }
  return tes.filter(t => {
    const b = claves(t.nombre)
    return b.length > 0 && (a.every(p => b.includes(p)) || b.every(p => a.includes(p)))
  }).sort((x, y) => Number(igual(y)) - Number(igual(x)))
}
export const conMismoEnlace = (enlace: string, versiones: Version[], salvo?: string) => versiones.find(v => v.id !== salvo && v.enlace === enlace)

// ---------- Tier list ----------
const puesto = (t: Tier | null) => t ? TIERS.indexOf(t) : TIERS.length
/** De mejor a peor; sin probar al final, lo más nuevo primero. */
export function comparar(a: Version, b: Version): number {
  return puesto(a.tier) - puesto(b.tier) || (a.tier ? a.orden - b.orden : b.creadaEn - a.creadaEn) || a.id.localeCompare(b.id)
}
export const deMejorAPeor = (vs: Version[]) => [...vs].sort(comparar)

export interface Fila { tier: Tier | null; versiones: Version[] }
/** Las filas S a D y la de sin probar, siempre todas aunque estén vacías. */
export function tierList(versiones: Version[]): Fila[] {
  const orden = deMejorAPeor(versiones)
  return [...TIERS, null].map(tier => ({ tier, versiones: orden.filter(v => v.tier === tier) }))
}

export interface Cambio { id: string; cambio: Partial<Version> }
/**
 * Mueve una versión a una fila, justo antes de `antesDe` (null: al final).
 * Se da la vecina y no el número de hueco para que funcione igual con la lista filtrada.
 * Casi siempre toca un solo documento; si ya no cabe nada entre dos, renumera la fila.
 */
export function mover(versiones: Version[], id: string, tier: Tier | null, antesDe: string | null = null): Cambio[] {
  const actual = versiones.find(v => v.id === id)
  if (!actual || antesDe === id) return []
  if (!tier) return actual.tier ? [{ id, cambio: { tier: null, orden: 0 } }] : []
  const enFila = deMejorAPeor(versiones.filter(v => v.tier === tier))
  if (!antesDe && enFila.at(-1)?.id === id) return []
  const fila = enFila.filter(v => v.id !== id)
  const hueco = antesDe ? fila.findIndex(v => v.id === antesDe) : -1, i = hueco < 0 ? fila.length : hueco
  const ant = fila[i - 1]?.orden, sig = fila[i]?.orden
  const orden = ant === undefined ? (sig === undefined ? 0 : sig - 1) : sig === undefined ? ant + 1 : (ant + sig) / 2
  if ((ant === undefined || orden > ant) && (sig === undefined || orden < sig)) {
    return actual.tier === tier && actual.orden === orden ? [] : [{ id, cambio: { tier, orden } }]
  }
  return [...fila.slice(0, i), actual, ...fila.slice(i)].flatMap((v, n) => v.id === id ? [{ id, cambio: { tier, orden: n } }] : v.orden === n ? [] : [{ id: v.id, cambio: { orden: n } }])
}

// ---------- Existencias y Reponer ----------
const TURNO: Record<Existencias, Existencias> = { queda: 'queda_poco', queda_poco: 'no_queda', no_queda: 'queda' }
/** Lo que toca al pulsar: queda → queda poco → no queda → queda. */
export const siguienteExistencias = (e: Existencias | null): Existencias => e ? TURNO[e] : 'queda'

const probada = (v: Version) => v.tier !== null || v.repetiria !== null
const faltan = (v: Version) => !esCasera(v) && (v.existencias === 'queda_poco' || v.existencias === 'no_queda')
const URGENCIA: Record<Existencias, number> = { no_queda: 0, queda_poco: 1, queda: 2 }
const GANAS = { si: 0, depende: 1, no: 2 }

export interface Reponer { comprar: Version[]; porProbar: Version[] }
/** `comprar`: ya probadas, que se acaban y no están descartadas ("no la repetiría"). Primero lo que falta del todo. */
export function reponer(versiones: Version[]): Reponer {
  const pocas = versiones.filter(faltan)
  return {
    comprar: pocas.filter(v => probada(v) && v.repetiria !== 'no').sort((a, b) =>
      URGENCIA[a.existencias!] - URGENCIA[b.existencias!] || GANAS[a.repetiria ?? 'depende'] - GANAS[b.repetiria ?? 'depende'] || comparar(a, b)),
    porProbar: deMejorAPeor(pocas.filter(v => !probada(v))),
  }
}
