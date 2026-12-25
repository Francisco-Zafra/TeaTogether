/** Archivo para cargar tés de golpe y como copia de seguridad. Se lee sin fiarse de lo que traiga. */
import { TIERS, type DatosTe, type DatosVersion, type Te, type TipoTe, type Version } from './tipos'
import type { Op } from './nube'
import { opsNuevaVersion, opsNuevoTe, opsTipos, type Foto } from './operaciones'
import { claves, leerEnlace, normalizar } from './texto'
import { añadirTipo } from './tiposTe'
import { deMejorAPeor, limpiarVersion, TE_VACIO, VERSION_VACIA } from './versiones'

interface VersionArchivo extends DatosVersion { orden: number; foto: string | null }
/** `tipo` es aquí el nombre, no el id: así el archivo vale para cualquier base de datos. */
export interface TeArchivo extends DatosTe { versiones: VersionArchivo[] }
export interface Archivo { app: 'TeaTogether'; tipos: Omit<TipoTe, 'id'>[]; tes: TeArchivo[] }

export function exportar(tes: Te[], versiones: Version[], tipos: TipoTe[], fotos: Map<string, string>): Archivo {
  return {
    app: 'TeaTogether', tipos: tipos.map(({ nombre, color }) => ({ nombre, color })),
    tes: tes.map(({ id, creadoEn: _, ...te }) => ({
      ...te, tipo: tipos.find(t => t.id === te.tipo)?.nombre ?? '',
      versiones: deMejorAPeor(versiones.filter(v => v.teId === id)).map(({ id: idV, teId: _t, miniatura, creadaEn: _c, ...v }) => ({ ...v, foto: fotos.get(idV) ?? miniatura })),
    })),
  }
}

// ---------- Lectura ----------
type Suelto = Record<string, unknown>
const objeto = (x: unknown): Suelto => typeof x === 'object' && x !== null && !Array.isArray(x) ? x as Suelto : {}
const lista = (x: unknown): unknown[] => Array.isArray(x) ? x : []
const texto = (x: unknown, max = 200) => typeof x === 'string' ? x.trim().slice(0, max) : ''
const uno = <T extends string>(x: unknown, de: readonly T[]): T | null => de.includes(x as T) ? x as T : null
const foto = (x: unknown) => typeof x === 'string' && x.length < 14_000_000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x) ? x : null

/** null si no es un archivo de TeaTogether. Lo que falte o no se entienda se queda vacío. */
export function leerArchivo(contenido: string): Archivo | null {
  let d: Suelto
  try { d = objeto(JSON.parse(contenido)) } catch { return null }
  if (d.app !== 'TeaTogether' || !Array.isArray(d.tes)) return null
  return {
    app: 'TeaTogether',
    tipos: lista(d.tipos).map(objeto).map(t => ({ nombre: texto(t.nombre), color: /^#[0-9a-f]{6}$/i.test(String(t.color)) ? String(t.color).toLowerCase() : '#cc9440' })).filter(t => t.nombre),
    tes: d.tes.map(objeto).map(t => ({
      ...TE_VACIO, nombre: texto(t.nombre), tipo: texto(t.tipo), sabor: texto(t.sabor), teina: uno(t.teina, ['si', 'poca', 'no'] as const),
      versiones: (lista(t.versiones).length ? lista(t.versiones) : [{}]).map(objeto).map(v => ({
        ...limpiarVersion({
          ...VERSION_VACIA, origen: uno(v.origen, ['fisica', 'online', 'casera'] as const) ?? 'fisica', nombre: texto(v.nombre), tier: uno(v.tier, TIERS),
          repetiria: uno(v.repetiria, ['si', 'no', 'depende'] as const), leche: uno(v.leche, ['mejor_con', 'mejor_sin', 'da_igual'] as const), notas: texto(v.notas, 5000),
          marca: texto(v.marca), tienda: texto(v.tienda), enlace: leerEnlace(texto(v.enlace, 2000)), precio: typeof v.precio === 'number' && v.precio >= 0 && v.precio < 10000 ? v.precio : null,
          existencias: uno(v.existencias, ['queda', 'queda_poco', 'no_queda'] as const),
          ingredientes: lista(v.ingredientes).map(objeto).map(i => ({ nombre: texto(i.nombre), cantidad: texto(i.cantidad) })), preparacion: texto(v.preparacion, 5000), tiempo: texto(v.tiempo), servir: uno(v.servir, ['caliente', 'fria'] as const),
        }), orden: typeof v.orden === 'number' && Number.isFinite(v.orden) ? v.orden : 0, foto: foto(v.foto),
      })),
    })).filter(t => t.nombre),
  }
}

// ---------- Plan ----------
export interface Entrada { que: 'nuevo' | 'version' | 'repetida'; te: TeArchivo; version: VersionArchivo; existente: Te | null }
const mismo = (a: string, b: string) => claves(a).sort().join(' ') === claves(b).sort().join(' ')
const huella = (v: DatosVersion) => [v.origen, v.nombre, v.tienda, v.marca].map(normalizar).join('|')

/** Qué pasaría al importarlo. Nada de lo que ya está se modifica: lo repetido se salta. */
export function planear(a: Archivo, tes: Te[], versiones: Version[]): Entrada[] {
  const vistas = new Set<string>()
  return a.tes.flatMap(te => {
    const existente = tes.find(t => mismo(t.nombre, te.nombre)) ?? null, clave = claves(te.nombre).sort().join(' ')
    return te.versiones.map((version, i): Entrada => {
      const h = `${clave}#${huella(version)}`
      const repetida = vistas.has(h) || (!!existente && versiones.some(v => v.teId === existente.id && huella(v) === huella(version)))
      vistas.add(h)
      return { que: repetida ? 'repetida' : existente || i ? 'version' : 'nuevo', te, version, existente }
    })
  })
}

/** Un grupo de escrituras por té, más el de los tipos que falten. `fotos` va por versión del archivo. */
export function opsImportar(plan: Entrada[], a: Archivo, tipos: TipoTe[], versiones: Version[], fotos: Map<object, Foto>, nuevoId: () => string, ahora: number): Op[][] {
  let todosTipos = tipos
  const todas = [...versiones], grupos = new Map<TeArchivo, Op[]>(), ids = new Map<string, string>()
  const idTipo = (nombre: string): string => {
    if (!nombre) return ''
    const ya = todosTipos.find(t => normalizar(t.nombre) === normalizar(nombre))
    if (ya) return ya.id
    todosTipos = añadirTipo(todosTipos, nombre, a.tipos.find(t => normalizar(t.nombre) === normalizar(nombre))?.color ?? '#cc9440') ?? todosTipos
    return todosTipos.at(-1)!.id
  }
  // Por orden dentro de cada tier, para que la tier list salga como estaba.
  for (const e of plan.filter(x => x.que !== 'repetida').sort((x, y) => x.version.orden - y.version.orden)) {
    const { orden: _, foto: __, ...datos } = e.version, clave = claves(e.te.nombre).sort().join(' ')
    const idV = nuevoId(), f = fotos.get(e.version) ?? null, idTe = e.existente?.id ?? ids.get(clave)
    let ops: Op[]
    if (idTe) ops = opsNuevaVersion(idV, idTe, datos, f, todas, ahora)
    else {
      const id = nuevoId(); ids.set(clave, id)
      const { versiones: _v, ...te } = e.te
      ops = opsNuevoTe(id, idV, { ...te, tipo: idTipo(te.tipo) }, datos, f, todas, ahora)
    }
    const puesta = ops.find(o => o.ruta === `versiones/${idV}`)
    if (puesta?.op === 'poner') todas.push({ ...puesta.datos, id: idV } as Version)
    grupos.set(e.te, [...grupos.get(e.te) ?? [], ...ops])
  }
  return [...(todosTipos === tipos ? [] : [opsTipos(todosTipos)]), ...grupos.values()]
}
