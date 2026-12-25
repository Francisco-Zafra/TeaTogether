/** Lo que pueden hacer las pantallas. Se ve al momento; si falla al guardar, sale un aviso. */
import type { DatosTe, DatosVersion, Existencias, Te, Tier, TipoTe, Version } from './tipos'
import { nube, type Op } from './nube'
import { intentar, leer } from './almacen'
import { esCasera, mover } from './versiones'
import * as tipos from './tiposTe'
import * as ops from './operaciones'

const escribir = (l: Op[]) => intentar(nube.escribir(l))
const nuevoId = () => crypto.randomUUID()

/** Devuelve el id del té nuevo. */
export function crearTe(te: DatosTe, v: DatosVersion, foto: ops.Foto | null = null): string {
  const id = nuevoId()
  escribir(ops.opsNuevoTe(id, nuevoId(), te, v, foto, leer().versiones, Date.now()))
  return id
}
export function añadirVersion(teId: string, v: DatosVersion, foto: ops.Foto | null = null): string {
  const id = nuevoId()
  escribir(ops.opsNuevaVersion(id, teId, v, foto, leer().versiones, Date.now()))
  return id
}
export const editarTe = (te: Te, d: DatosTe) => escribir(ops.opsEditarTe(te, d))
/** `foto`: undefined la deja como está, null la quita. `v` es la versión tal como estaba al abrir el formulario. */
export const editarVersion = (v: Version, d: DatosVersion, foto?: ops.Foto | null) => escribir(ops.opsEditarVersion(v, d, foto, leer().versiones))
export const borrarTe = (id: string) => escribir(ops.opsBorrarTe(id, leer().versiones))
export const borrarVersion = (id: string) => escribir(ops.opsBorrarVersion(id))

/** Soltar en la tier list: justo antes de `antesDe`, o al final de la fila. */
export const moverATier = (id: string, tier: Tier | null, antesDe: string | null = null) => escribir(ops.opsCambios(mover(leer().versiones, id, tier, antesDe)))
export function ponerExistencias(v: Version, existencias: Existencias) {
  if (!esCasera(v)) escribir(ops.opsCambios([{ id: v.id, cambio: { existencias } }]))
}
export const comprado = (v: Version) => ponerExistencias(v, 'queda')

/** Devuelven false si no se puede: nombre vacío o repetido, o tipo en uso. */
const guardarTipos = (l: TipoTe[] | null) => { if (l) escribir(ops.opsTipos(l)); return !!l }
export const añadirTipo = (nombre: string, color: string) => guardarTipos(tipos.añadirTipo(leer().tipos, nombre, color))
export const editarTipo = (id: string, p: Partial<Omit<TipoTe, 'id'>>) => guardarTipos(tipos.editarTipo(leer().tipos, id, p))
export const quitarTipo = (id: string) => guardarTipos(tipos.quitarTipo(leer().tipos, id, leer().tes))
