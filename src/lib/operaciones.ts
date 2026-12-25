/** Qué se escribe en cada acción, sin escribirlo: así se puede probar sin Firebase. Cada lista se guarda entera o nada. */
import type { DatosTe, DatosVersion, Te, TipoTe, Version } from './tipos'
import type { Op } from './nube'
import { diferencias, limpiarTe, limpiarVersion, mover, type Cambio } from './versiones'

export interface Foto { grande: string; miniatura: string }

const rutaTe = (id: string) => `tes/${id}`
const rutaVersion = (id: string) => `versiones/${id}`
export const rutaFoto = (idVersion: string) => `fotos/${idVersion}`
export const RUTA_AJUSTES = 'ajustes/compartidos'

export const opsCambios = (cambios: Cambio[]): Op[] => cambios.map(c => ({ op: 'actualizar', ruta: rutaVersion(c.id), datos: c.cambio }))

export function opsNuevaVersion(id: string, teId: string, d: DatosVersion, foto: Foto | null, todas: Version[], ahora: number): Op[] {
  const datos = limpiarVersion(d), fila = todas.filter(v => v.tier && v.tier === datos.tier)
  const orden = fila.length ? Math.max(...fila.map(v => v.orden)) + 1 : 0
  return [
    { op: 'poner', ruta: rutaVersion(id), datos: { ...datos, teId, orden, miniatura: foto?.miniatura ?? null, creadaEn: ahora } },
    ...(foto ? [{ op: 'poner', ruta: rutaFoto(id), datos: { datos: foto.grande } } as const] : []),
  ]
}
export function opsNuevoTe(id: string, idVersion: string, te: DatosTe, v: DatosVersion, foto: Foto | null, todas: Version[], ahora: number): Op[] {
  return [{ op: 'poner', ruta: rutaTe(id), datos: { ...limpiarTe(te), creadoEn: ahora } }, ...opsNuevaVersion(idVersion, id, v, foto, todas, ahora)]
}

export function opsEditarTe(te: Te, d: DatosTe): Op[] {
  const datos = diferencias<Te>(te, limpiarTe(d))
  return Object.keys(datos).length ? [{ op: 'actualizar', ruta: rutaTe(te.id), datos }] : []
}

/** `foto`: undefined no la toca, null la quita. */
export function opsEditarVersion(v: Version, d: DatosVersion, foto: Foto | null | undefined, todas: Version[]): Op[] {
  const { tier, ...resto } = limpiarVersion(d), datos = diferencias<Version>(v, resto)
  if (foto !== undefined) datos.miniatura = foto?.miniatura ?? null
  // Cambiar de tier desde el formulario es lo mismo que arrastrarla al final de esa fila.
  if (tier !== v.tier) Object.assign(datos, mover(todas, v.id, tier).find(c => c.id === v.id)?.cambio)
  return [
    ...(Object.keys(datos).length ? [{ op: 'actualizar', ruta: rutaVersion(v.id), datos } as const] : []),
    ...(foto ? [{ op: 'poner', ruta: rutaFoto(v.id), datos: { datos: foto.grande } } as const] : foto === null ? [{ op: 'borrar', ruta: rutaFoto(v.id) } as const] : []),
  ]
}

export const opsBorrarVersion = (id: string): Op[] => [{ op: 'borrar', ruta: rutaVersion(id) }, { op: 'borrar', ruta: rutaFoto(id) }]
export const opsBorrarTe = (id: string, todas: Version[]): Op[] => [{ op: 'borrar', ruta: rutaTe(id) }, ...todas.filter(v => v.teId === id).flatMap(v => opsBorrarVersion(v.id))]
export const opsTipos = (tipos: TipoTe[]): Op[] => [{ op: 'poner', ruta: RUTA_AJUSTES, datos: { tipos } }]
