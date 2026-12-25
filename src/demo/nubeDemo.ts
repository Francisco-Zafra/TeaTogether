/*
 * Nube local para desarrollar sin Firebase (`npm run demo`). Se guarda en este navegador.
 * ?login deja fuera · ?otro entra con una cuenta sin acceso · ?vacio sin tés · ?reiniciar vuelve a empezar.
 */
import type { Cuenta, Datos, Nube, Op } from '../lib/nube'
import type { DatosTe, DatosVersion } from '../lib/tipos'
import chai from './fotos/chai.jpg'
import earl from './fotos/earl.jpg'
import limon from './fotos/limon.jpg'
import { TE_VACIO, VERSION_VACIA } from '../lib/versiones'

const q = new URLSearchParams(location.search), CLAVE = 'teatogether-demo', DIA = 86400_000
type BD = Record<string, Datos>
const FOTOS: Record<string, string> = { 'chai-1': chai, 'earl-1': earl, 'limon-1': limon }

function inicial(): BD {
  const bd: BD = {}
  if (q.has('vacio')) return bd
  let n = 0
  const te = (id: string, t: Partial<DatosTe>, versiones: Partial<DatosVersion>[]) => {
    bd[`tes/${id}`] = { ...TE_VACIO, ...t, creadoEn: Date.now() - ++n * DIA }
    versiones.forEach((v, i) => {
      const idV = `${id}-${i + 1}`, foto = FOTOS[idV]
      if (foto) bd[`fotos/${idV}`] = { datos: foto }
      bd[`versiones/${idV}`] = { ...VERSION_VACIA, ...v, ...(v.origen === 'casera' ? { existencias: null } : {}), teId: id, orden: n, miniatura: foto ?? null, creadaEn: Date.now() - n * DIA }
    })
  }
  te('chai', { nombre: 'Chai', tipo: 'negro', sabor: 'Canela, cardamomo y jengibre', teina: 'si' }, [
    { tienda: 'Tienda del centro', precio: 6.5, tier: 'S', repetiria: 'si', leche: 'mejor_con', existencias: 'queda_poco', notas: 'La canela no tapa el té y el jengibre pica un poco al final.' },
    { origen: 'online', tienda: 'Amazon', enlace: 'https://www.amazon.es/', precio: 3.95, tier: 'C', repetiria: 'no', leche: 'mejor_con', existencias: 'no_queda', notas: 'Demasiado dulce. Sabe más a vainilla que a especias.' },
  ])
  te('rooibos', { nombre: 'Rooibos con vainilla', tipo: 'rooibos', sabor: 'Vainilla', teina: 'no' }, [
    { tienda: 'Supermercado', precio: 1.8, tier: 'A', repetiria: 'si', leche: 'da_igual', existencias: 'no_queda', notas: 'Para por la noche.' },
  ])
  te('sencha', { nombre: 'Sencha', tipo: 'verde', teina: 'si' }, [{ tienda: 'Tienda del centro', precio: 5.2, tier: 'B', repetiria: 'depende', leche: 'mejor_sin', notas: 'Amarga si se deja de más.' }])
  te('manzanilla', { nombre: 'Manzanilla con miel', tipo: 'manzanilla', teina: 'no' }, [{ tienda: 'Supermercado', precio: 1.2, tier: 'D', repetiria: 'no', leche: 'mejor_sin', notas: 'Demasiado dulce.' }])
  te('earl', { nombre: 'Earl Grey', tipo: 'negro', sabor: 'Bergamota', teina: 'si' }, [{ tienda: 'Herbolario', marca: 'La Tetera', precio: 4.2, tier: 'B', repetiria: 'depende', leche: 'da_igual', notas: 'Bueno por la mañana. Por la tarde resulta perfumado de más.' }])
  te('puerh', { nombre: 'Pu-erh', tipo: 'pu-erh', sabor: 'Tierra húmeda y madera', teina: 'poca' }, [{ tienda: 'Tienda del centro', tier: 'C', repetiria: 'depende', leche: 'mejor_sin', notas: 'Raro. Hay que darle otra oportunidad.' }])
  te('frutos', { nombre: 'Frutos rojos', tipo: 'fruta', sabor: 'Hibisco y frambuesa', teina: 'no' }, [{ origen: 'online', tienda: 'Amazon', enlace: 'https://www.amazon.es/', tier: 'D', repetiria: 'no', notas: 'Huele muy bien y luego sabe a agua ácida.' }])
  te('oolong', { nombre: 'Oolong', tipo: 'oolong' }, [{ origen: 'online', tienda: 'Amazon', enlace: 'https://www.amazon.es/', existencias: 'no_queda' }])
  te('jazmin', { nombre: 'Verde con jazmín', tipo: 'verde', sabor: 'Floral', teina: 'si' }, [{ tienda: 'Tienda del centro', existencias: 'no_queda' }])
  te('limon', { nombre: 'Agua con limón', tipo: 'agua', sabor: 'Cítrico', teina: 'no' }, [
    { origen: 'casera', nombre: 'Con jengibre', tier: 'A', repetiria: 'si', notas: 'Reconforta mucho, pero con más jengibre pica demasiado.', ingredientes: [{ nombre: 'Limón', cantidad: '1/2' }, { nombre: 'Jengibre', cantidad: '3 rodajas' }, { nombre: 'Agua', cantidad: '500 ml' }], preparacion: 'Agua caliente, sin que llegue a hervir, y reposar tapado.', tiempo: '10 minutos', servir: 'caliente' },
    { origen: 'casera', nombre: 'Con menta', tier: 'B', repetiria: 'si', notas: 'La más refrescante. Sin azúcar está mejor.', ingredientes: [{ nombre: 'Limón', cantidad: '1' }, { nombre: 'Menta', cantidad: '6 hojas' }, { nombre: 'Agua', cantidad: '1 l' }], preparacion: 'Todo en frío, a la nevera.', tiempo: '2 horas', servir: 'fria' },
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
