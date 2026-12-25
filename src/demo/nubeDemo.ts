/*
 * Nube local para desarrollar sin Firebase (`npm run demo`). Se guarda en este navegador.
 * ?login deja fuera · ?otro entra con una cuenta sin acceso · ?vacio sin tés · ?reiniciar vuelve a empezar.
 */
import type { Cuenta, Datos, Nube, Op } from '../lib/nube'
import type { DatosTe, DatosVersion } from '../lib/tipos'
import { TE_VACIO, VERSION_VACIA } from '../lib/versiones'

const q = new URLSearchParams(location.search), CLAVE = 'teatogether-demo', DIA = 86400_000
type BD = Record<string, Datos>

function inicial(): BD {
  const bd: BD = {}
  if (q.has('vacio')) return bd
  let n = 0
  const te = (id: string, t: Partial<DatosTe>, versiones: Partial<DatosVersion>[]) => {
    bd[`tes/${id}`] = { ...TE_VACIO, ...t, creadoEn: Date.now() - ++n * DIA }
    versiones.forEach((v, i) => {
      bd[`versiones/${id}-${i + 1}`] = { ...VERSION_VACIA, ...v, ...(v.origen === 'casera' ? { existencias: null } : {}), teId: id, orden: n, miniatura: null, creadaEn: Date.now() - n * DIA }
    })
  }
  te('chai', { nombre: 'Chai', tipo: 'negro', sabor: 'Especiado', teina: 'si' }, [
    { tienda: 'Tienda del centro', precio: 6.5, formato: 'granel', tier: 'S', repetiria: 'si', leche: 'mejor_con', existencias: 'queda_poco', notas: 'Mucho cardamomo. El que más le gusta.' },
    { origen: 'online', tienda: 'Amazon', enlace: 'https://www.amazon.es/', precio: 3.95, formato: 'bolsita', tier: 'C', repetiria: 'no', leche: 'mejor_con', existencias: 'no_queda', notas: 'Sabe sobre todo a canela.' },
  ])
  te('rooibos', { nombre: 'Rooibos con vainilla', tipo: 'rooibos', sabor: 'Vainilla', teina: 'no' }, [
    { tienda: 'Supermercado', precio: 1.8, formato: 'bolsita', tier: 'A', repetiria: 'si', leche: 'da_igual', existencias: 'no_queda', notas: 'Para por la noche.' },
  ])
  te('sencha', { nombre: 'Sencha', tipo: 'verde', teina: 'si' }, [{ tienda: 'Tienda del centro', precio: 5.2, formato: 'granel', tier: 'B', repetiria: 'depende', leche: 'mejor_sin', notas: 'Amarga si se deja de más.' }])
  te('manzanilla', { nombre: 'Manzanilla con miel', tipo: 'manzanilla', teina: 'no' }, [{ tienda: 'Supermercado', precio: 1.2, formato: 'bolsita', tier: 'D', repetiria: 'no', leche: 'mejor_sin', notas: 'Demasiado dulce.' }])
  te('jazmin', { nombre: 'Verde con jazmín', tipo: 'verde', sabor: 'Floral', teina: 'si' }, [{ tienda: 'Tienda del centro', existencias: 'no_queda' }])
  te('limon', { nombre: 'Agua con limón', tipo: 'agua', sabor: 'Cítrico', teina: 'no' }, [
    { origen: 'casera', nombre: 'Con jengibre', tier: 'A', repetiria: 'si', ingredientes: [{ nombre: 'Limón', cantidad: '1/2' }, { nombre: 'Jengibre', cantidad: '3 rodajas' }, { nombre: 'Agua', cantidad: '500 ml' }], preparacion: 'Agua caliente, sin que llegue a hervir, y reposar tapado.', minutos: 10, servir: 'caliente' },
    { origen: 'casera', nombre: 'Con menta', tier: 'B', repetiria: 'si', ingredientes: [{ nombre: 'Limón', cantidad: '1' }, { nombre: 'Menta', cantidad: '6 hojas' }, { nombre: 'Agua', cantidad: '1 l' }], preparacion: 'Todo en frío, a la nevera.', minutos: 120, servir: 'fria' },
  ])
  return bd
}

if (q.has('reiniciar')) localStorage.removeItem(CLAVE)
let bd: BD = inicial()
try { if (!q.has('vacio')) bd = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') ?? bd } catch { /* se empieza de cero */ }

const oyentes = new Set<() => void>()
const avisar = () => oyentes.forEach(f => f())
const escuchar = (f: () => void) => {
  let vivo = true
  const g = () => { if (vivo) f() }
  oyentes.add(g); queueMicrotask(g)
  return () => { vivo = false; oyentes.delete(g) }
}
addEventListener('storage', e => { if (e.key === CLAVE && e.newValue) { bd = JSON.parse(e.newValue); avisar() } })

function aplicar(ops: Op[]) {
  const nueva = { ...bd }
  for (const o of ops) {
    if (o.op === 'borrar') { delete nueva[o.ruta]; continue }
    if (o.op === 'actualizar' && !nueva[o.ruta]) throw new Error('No existe ' + o.ruta)
    nueva[o.ruta] = o.op === 'poner' ? { ...o.datos } : { ...nueva[o.ruta], ...o.datos }
  }
  bd = nueva
  if (!q.has('vacio')) try { localStorage.setItem(CLAVE, JSON.stringify(bd)) } catch { console.warn('La demo no cabe en el navegador: se perderá al recargar') }
  avisar()
}

const OTRO = q.has('otro')
const CUENTA: Cuenta = OTRO ? { uid: 'otro', nombre: 'Otro', correo: 'otro@ejemplo.com', foto: null } : { uid: 'elena', nombre: 'Elena', correo: 'elena@ejemplo.com', foto: null }
let cambia: (c: Cuenta | null) => void = () => {}
const negar = (error?: (c: string) => void) => { queueMicrotask(() => error?.('permission-denied')); return () => {} }

export const nubeDemo: Nube = {
  alCambiarCuenta(cb) { cambia = cb; queueMicrotask(() => cb(q.has('login') ? null : CUENTA)) },
  async entrar() { cambia(CUENTA) },
  async salir() { cambia(null) },
  doc: (ruta, cb, error) => OTRO ? negar(error) : escuchar(() => cb(bd[ruta] ?? null)),
  col: (ruta, cb, error) => OTRO ? negar(error) : escuchar(() => cb(Object.entries(bd).filter(([k]) => k.startsWith(ruta + '/')).map(([k, d]) => ({ ...d, id: k.slice(ruta.length + 1) })))),
  async escribir(ops) { aplicar(ops) },
}
