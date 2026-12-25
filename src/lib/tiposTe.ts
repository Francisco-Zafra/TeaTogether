import type { Te, TipoTe } from './tipos'
import { normalizar } from './texto'

/** Los de partida; se editan en Ajustes. Los colores son provisionales, hasta que llegue el diseño. */
export const TIPOS_INICIALES: TipoTe[] = [
  { id: 'verde', nombre: 'Verde', color: '#b9c48a' },
  { id: 'negro', nombre: 'Negro', color: '#a8602c' },
  { id: 'blanco', nombre: 'Blanco', color: '#e6dcb4' },
  { id: 'oolong', nombre: 'Oolong', color: '#c98f45' },
  { id: 'pu-erh', nombre: 'Pu-erh', color: '#5f3323' },
  { id: 'matcha', nombre: 'Matcha', color: '#7f9a4c' },
  { id: 'rooibos', nombre: 'Rooibos', color: '#b04a2f' },
  { id: 'manzanilla', nombre: 'Manzanilla', color: '#e0b94f' },
  { id: 'hierbas', nombre: 'Hierbas', color: '#a9b36b' },
  { id: 'fruta', nombre: 'Infusión de fruta', color: '#c2506a' },
  { id: 'agua', nombre: 'Agua infusionada', color: '#cfe0d8' },
]

const libre = (tipos: TipoTe[], nombre: string, salvo?: string) => !!nombre.trim() && !tipos.some(t => t.id !== salvo && normalizar(t.nombre) === normalizar(nombre))

/** Las tres devuelven null si no se puede (nombre vacío o repetido, o tipo en uso). */
export function añadirTipo(tipos: TipoTe[], nombre: string, color: string): TipoTe[] | null {
  if (!libre(tipos, nombre)) return null
  const raiz = normalizar(nombre).replace(/ /g, '-') || 'tipo'
  let id = raiz
  for (let n = 2; tipos.some(t => t.id === id); n++) id = `${raiz}-${n}`
  return [...tipos, { id, nombre: nombre.trim(), color }]
}
export function editarTipo(tipos: TipoTe[], id: string, p: Partial<Omit<TipoTe, 'id'>>): TipoTe[] | null {
  if (p.nombre !== undefined && !libre(tipos, p.nombre, id)) return null
  return tipos.map(t => t.id === id ? { ...t, ...p, nombre: (p.nombre ?? t.nombre).trim() } : t)
}
export const usosDe = (id: string, tes: Te[]) => tes.filter(t => t.tipo === id).length
export const quitarTipo = (tipos: TipoTe[], id: string, tes: Te[]): TipoTe[] | null => usosDe(id, tes) ? null : tipos.filter(t => t.id !== id)
