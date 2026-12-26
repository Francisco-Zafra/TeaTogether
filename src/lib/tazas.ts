/** Qué taza de la colección le toca a cada té: al azar, pero siempre la misma, y sin repetir hasta gastarlas todas. */
import type { Te } from './tipos'

export const CUANTAS = 20
const azar = (id: string) => { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.codePointAt(0)!, 16777619); h ^= h >>> 15; return (h >>> 0) % CUANTAS }

/** Por orden de llegada: un té nuevo no le quita la taza a ninguno. */
export function repartirTazas(tes: Pick<Te, 'id' | 'creadoEn'>[]): Map<string, number> {
  const reparto = new Map<string, number>(), usadas = new Set<number>()
  for (const { id } of [...tes].sort((a, b) => a.creadoEn - b.creadoEn || a.id.localeCompare(b.id))) {
    if (usadas.size === CUANTAS) usadas.clear()
    let n = azar(id)
    while (usadas.has(n)) n = (n + 1) % CUANTAS
    usadas.add(n); reparto.set(id, n)
  }
  return reparto
}
