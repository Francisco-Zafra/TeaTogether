import type { Te, TipoTe } from './tipos'
import { normalizar } from './texto'

/** Los de partida; se editan en Ajustes. El color es el de la infusión en la taza, no el del nombre: el té negro es ámbar. */
export const TIPOS_INICIALES: TipoTe[] = [
  { id: 'verde', nombre: 'Verde', color: '#a9b56f' },
  { id: 'negro', nombre: 'Negro', color: '#9c5a2b' },
  { id: 'blanco', nombre: 'Blanco', color: '#e3d59c' },
  { id: 'oolong', nombre: 'Oolong', color: '#cc9440' },
  { id: 'pu-erh', nombre: 'Pu-erh', color: '#5e2c20' },
  { id: 'matcha', nombre: 'Matcha', color: '#7c9450' },
  { id: 'rooibos', nombre: 'Rooibos', color: '#b4472a' },
  { id: 'manzanilla', nombre: 'Manzanilla', color: '#dfb545' },
  { id: 'hierbas', nombre: 'Hierbas', color: '#c3c795' },
  { id: 'fruta', nombre: 'Infusión de fruta', color: '#a33e5e' },
  { id: 'agua', nombre: 'Agua infusionada', color: '#b3cccb' },
]
/** Para elegir en Ajustes. */
export const COLORES = [...TIPOS_INICIALES.map(t => t.color), '#d98a6a', '#6f5a86', '#4c6a97', '#38332f']
export const SIN_TIPO: TipoTe = { id: '', nombre: '', color: '#e5e1d4' }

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
