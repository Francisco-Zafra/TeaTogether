/** Pantallas sobre el historial del navegador, para que el botón Atrás del móvil haga lo que se espera. */
import { useSyncExternalStore } from 'react'

export type Pestaña = 'tes' | 'tier' | 'reponer'
export type Pantalla =
  | { p: Pestaña }
  | { p: 'ficha'; te: string }
  /** Nada: té nuevo · te: otra versión de ese té · version: editar */
  | { p: 'form'; te?: string; version?: string }
  | { p: 'ajustes' }
interface Entrada { n: number; pantalla: Pantalla; pestaña: Pestaña }

const INICIO: Entrada = { n: 0, pantalla: { p: 'tier' }, pestaña: 'tier' }
let actual: Entrada = (history.state as { entrada?: Entrada } | null)?.entrada ?? INICIO
// Un formulario a medias no sobrevive a recargar: se vuelve a la pestaña.
if (actual.pantalla.p === 'form') actual = { ...actual, pantalla: { p: actual.pestaña } }
history.replaceState({ entrada: actual }, '')

const oyentes = new Set<() => void>()
const poner = (e: Entrada) => { actual = e; oyentes.forEach(f => f()) }
export const useNav = () => useSyncExternalStore(f => { oyentes.add(f); return () => { oyentes.delete(f) } }, () => actual)

const esPestaña = (p: Pantalla): p is { p: Pestaña } => p.p === 'tes' || p.p === 'tier' || p.p === 'reponer'
export function ir(pantalla: Pantalla, sustituir = false) {
  // Entre pestañas no se acumula historial.
  const reemplaza = sustituir || (esPestaña(pantalla) && esPestaña(actual.pantalla))
  const e: Entrada = { n: actual.n + (reemplaza ? 0 : 1), pantalla, pestaña: esPestaña(pantalla) ? pantalla.p : actual.pestaña }
  history[reemplaza ? 'replaceState' : 'pushState']({ entrada: e }, '')
  poner(e)
}
export const volver = () => { if (actual.n) history.back(); else ir({ p: actual.pestaña }, true) }

/** Mientras haya algo sin guardar: se llama al intentar salir, y si devuelve true no se sale. */
let guardia: (() => boolean) | null = null
export const ponerGuardia = (f: (() => boolean) | null) => { guardia = f }

addEventListener('popstate', e => {
  if (guardia?.()) { history.pushState({ entrada: actual }, ''); return }
  poner((e.state as { entrada?: Entrada } | null)?.entrada ?? INICIO)
})
