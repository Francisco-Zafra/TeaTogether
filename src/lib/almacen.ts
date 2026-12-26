import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { Te, TipoTe, Version } from './tipos'
import { nube, type Cuenta } from './nube'
import { leerTe, leerVersion } from './versiones'
import { repartirTazas } from './tazas'
import { TIPOS_INICIALES } from './tiposTe'
import { RUTA_AJUSTES, rutaFoto } from './operaciones'

export interface Aviso { texto: string; deshacer?: () => void }
export interface EstadoApp {
  fase: 'cargando' | 'fuera' | 'sinAcceso' | 'dentro'
  cuenta: Cuenta | null
  correoRechazado: string
  tes: Te[]
  versiones: Version[]
  tipos: TipoTe[]
  sinRed: boolean
  aviso: Aviso | null
}
const limpio = { tes: [], versiones: [], tipos: TIPOS_INICIALES }
let estado: EstadoApp = { ...limpio, fase: 'cargando', cuenta: null, correoRechazado: '', sinRed: !navigator.onLine, aviso: null }

const oyentes = new Set<() => void>()
export const leer = () => estado
export function fijar(p: Partial<EstadoApp>) { estado = { ...estado, ...p }; oyentes.forEach(o => o()) }
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }
/** `elegir` debe devolver algo que ya esté en el estado; lo calculado, con useMemo aparte. */
export function useApp<T>(elegir: (e: EstadoApp) => T): T { return useSyncExternalStore(suscribir, () => elegir(estado)) }

/** Devuelve la taza de cada té. */
export function useTazas(): (idTe: string) => number {
  const tes = useApp(e => e.tes), reparto = useMemo(() => repartirTazas(tes), [tes])
  return id => reparto.get(id) ?? 0
}

/** La foto grande solo se pide al abrir la ficha. undefined: llegando · null: no hay. */
export function useFoto(v: Version | undefined): string | null | undefined {
  const id = v?.miniatura ? v.id : null
  const [foto, setFoto] = useState<{ id: string; datos: string | null } | null>(null)
  useEffect(() => id ? nube.doc(rutaFoto(id), d => setFoto({ id, datos: (d?.datos as string | undefined) ?? null }), () => setFoto({ id, datos: null })) : undefined, [id])
  return !id ? null : foto?.id === id ? foto.datos : undefined
}

// ---------- Avisos cortos ----------
let reloj = 0
export const cerrarAviso = () => { clearTimeout(reloj); fijar({ aviso: null }) }
export function avisar(texto: string, deshacer?: () => void) {
  clearTimeout(reloj); fijar({ aviso: { texto, deshacer } })
  reloj = window.setTimeout(cerrarAviso, deshacer ? 6000 : 3500)
}
/** Para escrituras que se lanzan y siguen: si fallan, que se sepa. */
export const intentar = (p: Promise<unknown>) => { p.catch(e => { console.error(e); avisar('No se ha podido guardar') }) }

// ---------- Arranque ----------
let cortar: (() => void)[] = []
function soltar() { cortar.forEach(f => f()); cortar = [] }

export function arrancar() {
  addEventListener('online', () => fijar({ sinRed: false }))
  addEventListener('offline', () => fijar({ sinRed: true }))
  nube.alCambiarCuenta(c => {
    soltar()
    if (!c) { fijar({ ...limpio, cuenta: null, fase: estado.fase === 'sinAcceso' ? 'sinAcceso' : 'fuera' }); return }
    fijar({ ...limpio, cuenta: c, fase: 'cargando' })
    conectar(c)
  })
}

function conectar(c: Cuenta) {
  // Se entra cuando ha llegado todo, para no enseñar tés sin sus versiones.
  const faltan = new Set(['tes', 'versiones', 'ajustes'])
  const llega = (que: string, p: Partial<EstadoApp>) => {
    faltan.delete(que)
    fijar(faltan.size ? p : { ...p, fase: 'dentro' })
  }
  const error = (codigo: string) => {
    if (codigo !== 'permission-denied') { console.error(codigo); avisar('No se han podido cargar los tés'); return }
    // Quien decide si puedes entrar son las reglas, no una lista en el código. Las tres consultas fallan a la vez: basta con la primera.
    if (estado.cuenta?.uid !== c.uid || estado.fase === 'sinAcceso') return
    soltar()
    fijar({ ...limpio, fase: 'sinAcceso', correoRechazado: c.correo })
    void nube.salir()
  }
  cortar.push(
    nube.col('tes', f => llega('tes', { tes: f.map(leerTe) }), error),
    nube.col('versiones', f => llega('versiones', { versiones: f.map(leerVersion) }), error),
    nube.doc(RUTA_AJUSTES, d => llega('ajustes', { tipos: (d?.tipos as TipoTe[] | undefined) ?? TIPOS_INICIALES }), error),
  )
}

export async function entrar() {
  try { await nube.entrar() } catch (e) {
    const codigo = (e as { code?: string }).code ?? ''
    if (/popup-closed|cancelled-popup/.test(codigo)) return
    console.error(e); avisar('No se ha podido entrar')
  }
}
export const salir = () => { nube.salir().catch(e => { console.error(e); avisar('No se ha podido salir') }) }
