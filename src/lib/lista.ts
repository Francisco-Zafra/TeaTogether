import type { Existencias, Te, Teina, Tier, TipoTe, Version } from './tipos'
import { deMejorAPeor, esCasera } from './versiones'
import { normalizar } from './texto'

export interface Filtros {
  texto: string
  /** Vacío: todos. */
  tipos: string[]
  leche: 'con' | 'sin' | null
  teina: Teina[]
  existencias: Existencias[]
  origen: 'comprado' | 'casero' | null
}
export const SIN_FILTROS: Filtros = { texto: '', tipos: [], leche: null, teina: [], existencias: [], origen: null }
export const cuantosFiltros = (f: Filtros) => [f.tipos.length, f.leche, f.teina.length, f.existencias.length, f.origen].filter(Boolean).length

/** Una línea de la pantalla Tés. */
export interface FichaTe {
  te: Te
  /** De mejor a peor. */
  versiones: Version[]
  mejorTier: Tier | null
  miniatura: string | null
  /** De la versión de la que más quede. null si todas son caseras. */
  existencias: Existencias | null
}

export function fichaDe(te: Te, todas: Version[]): FichaTe {
  const versiones = deMejorAPeor(todas.filter(v => v.teId === te.id)), compradas = versiones.filter(v => !esCasera(v))
  return {
    te, versiones, mejorTier: versiones[0]?.tier ?? null, miniatura: versiones.find(v => v.miniatura)?.miniatura ?? null,
    existencias: (['queda', 'queda_poco', 'no_queda'] as const).find(e => compradas.some(v => v.existencias === e)) ?? null,
  }
}

const pasaTe = (t: Te, f: Filtros) => (!f.tipos.length || f.tipos.includes(t.tipo)) && (!f.teina.length || (t.teina !== null && f.teina.includes(t.teina)))
const pasaVersion = (v: Version, f: Filtros) =>
  (!f.leche || v.leche === 'da_igual' || v.leche === (f.leche === 'con' ? 'mejor_con' : 'mejor_sin')) &&
  (!f.existencias.length || (v.existencias !== null && f.existencias.includes(v.existencias))) &&
  (!f.origen || esCasera(v) === (f.origen === 'casero'))
const miraVersion = (f: Filtros) => !!(f.leche || f.existencias.length || f.origen)

/** Todas las palabras buscadas tienen que estar, en cualquier orden, en el té o en sus versiones. */
function pasaTexto(te: Te, versiones: Version[], tipos: TipoTe[], texto: string) {
  const buscadas = normalizar(texto).split(' ').filter(Boolean)
  if (!buscadas.length) return true
  const todo = normalizar([te.nombre, te.sabor, tipos.find(t => t.id === te.tipo)?.nombre ?? '',
    ...versiones.flatMap(v => [v.nombre, v.marca, v.tienda, v.notas, ...v.ingredientes.map(i => i.nombre)])].join(' '))
  return buscadas.every(p => todo.includes(p))
}

/** Pantalla Tés, por orden alfabético. Un té sale si alguna de sus versiones cumple a la vez todo lo que se le pide. */
export function listaTes(tes: Te[], versiones: Version[], tipos: TipoTe[], f: Filtros = SIN_FILTROS): FichaTe[] {
  return tes.map(t => fichaDe(t, versiones))
    .filter(x => pasaTe(x.te, f) && (!miraVersion(f) || x.versiones.some(v => pasaVersion(v, f))) && pasaTexto(x.te, x.versiones, tipos, f.texto))
    .sort((a, b) => a.te.nombre.localeCompare(b.te.nombre, 'es', { sensitivity: 'base', numeric: true }))
}

/** Las versiones que se ven en la tier list con esos filtros. */
export function filtrarVersiones(tes: Te[], versiones: Version[], f: Filtros): Version[] {
  const pasan = new Set(tes.filter(t => pasaTe(t, f)).map(t => t.id))
  return versiones.filter(v => pasan.has(v.teId) && pasaVersion(v, f))
}
