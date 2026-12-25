import { describe, expect, it } from 'vitest'
import type { Te, Version } from './tipos'
import { claves, leerEnlace, leerPrecio, normalizar, tiendaDe } from './texto'
import { conMismoEnlace, deMejorAPeor, detalle, erroresTe, leerTe, leerVersion, limpiarVersion, mover, opinion, parecidos, reponer, siguienteExistencias, TE_VACIO, tierList, titulo, VERSION_VACIA } from './versiones'
import { fichaDe, filtrarVersiones, listaTes, SIN_FILTROS, type Filtros } from './lista'
import { exportar, leerArchivo, opsImportar, planear } from './respaldo'
import { tinta } from './color'
import { añadirTipo, editarTipo, quitarTipo, TIPOS_INICIALES } from './tiposTe'
import { opsBorrarTe, opsEditarTe, opsEditarVersion, opsNuevoTe } from './operaciones'

const te = (id: string, x: Partial<Te> = {}) => leerTe({ id, nombre: id, tipo: 'verde', ...x })
const v = (id: string, x: Partial<Version> = {}) => leerVersion({ id, teId: 't', ...x })
/** Aplica los cambios y devuelve los ids de una fila en orden. */
const tras = (vs: Version[], cambios: ReturnType<typeof mover>, tier: Version['tier']) =>
  deMejorAPeor(vs.map(x => ({ ...x, ...cambios.find(c => c.id === x.id)?.cambio })).filter(x => x.tier === tier)).map(x => x.id)
const ids = (l: { id: string }[]) => l.map(x => x.id)

describe('texto', () => {
  it('normaliza y saca palabras clave', () => {
    expect(normalizar('  Té  Matcha-Ñora ')).toBe('te matcha nora')
    expect(claves('Infusión de limón')).toEqual(['limon'])
    expect(claves('Té')).toEqual(['te'])
  })
  it('lee precios a la española', () => {
    expect(['4,50 €', '3', '2.9', ''].map(leerPrecio)).toEqual([4.5, 3, 2.9, null])
    expect(['abc', '1,234', '-2'].map(leerPrecio)).toEqual([undefined, undefined, undefined])
  })
  it('limpia enlaces y rechaza lo que no es web', () => {
    expect(leerEnlace('Mira esto https://www.amazon.es/Te-Chai/dp/B00ABCDEF1/ref=sr_1?tag=x&th=1')).toBe('https://www.amazon.es/dp/B00ABCDEF1')
    expect(leerEnlace('https://tienda.com/te?id=3&utm_source=a.')).toBe('https://tienda.com/te?id=3')
    expect(leerEnlace('tienda.com/te')).toBe('https://tienda.com/te')
    expect(leerEnlace('javascript:alert(1)')).toBeNull()
    expect(leerEnlace('nada')).toBeNull()
  })
  it('deduce la tienda', () => {
    expect(['https://www.amazon.es/dp/X', 'https://amzn.eu/d/abc', 'https://www.teashop.com/x', 'https://noamazon.es'].map(tiendaDe)).toEqual(['Amazon', 'Amazon', 'teashop.com', 'noamazon.es'])
  })
})

describe('formularios', () => {
  it('solo exige nombre y tipo', () => {
    expect(Object.keys(erroresTe({ ...TE_VACIO, nombre: ' ' }))).toEqual(['nombre', 'tipo'])
    expect(erroresTe({ ...TE_VACIO, nombre: 'Chai', tipo: 'negro' })).toEqual({})
  })
  it('al pasar a casera no quedan restos de compra, ni al revés', () => {
    const mezcla = { ...VERSION_VACIA, marca: 'X', tienda: 'Y', precio: 3, enlace: 'https://a.es/', ingredientes: [{ nombre: ' Limón ', cantidad: '1' }, { nombre: ' ', cantidad: '2' }], tiempo: '5 minutos' }
    expect(limpiarVersion({ ...mezcla, origen: 'casera' })).toMatchObject({ marca: '', tienda: '', precio: null, enlace: null, existencias: null, tiempo: '5 minutos', ingredientes: [{ nombre: 'Limón', cantidad: '1' }] })
    expect(limpiarVersion({ ...mezcla, origen: 'fisica' })).toMatchObject({ marca: 'X', precio: 3, enlace: 'https://a.es/', ingredientes: [], tiempo: '', existencias: 'queda' })
    expect(limpiarVersion({ ...mezcla, origen: 'online', tienda: '' }).tienda).toBe('a.es')
  })
  it('avisa de tés parecidos, el igual primero', () => {
    const tes = [te('a', { nombre: 'Chai de vainilla' }), te('b', { nombre: 'Té chai' }), te('c', { nombre: 'Sencha' })]
    expect(ids(parecidos('chai', tes))).toEqual(['b', 'a'])
    expect(parecidos('', tes)).toEqual([])
    expect(conMismoEnlace('https://a.es/', [v('x', { enlace: 'https://a.es/' })], 'x')).toBeUndefined()
  })
  it('nombra las versiones sin repetir', () => {
    const vs = [v('a', { marca: 'Una', tienda: 'Amazon', precio: 2 }), v('b', { marca: 'X', tienda: 'X' }), v('c', { origen: 'casera', tiempo: '2 horas', servir: 'fria' }), v('d', { origen: 'casera', nombre: 'Con menta' }), v('e')]
    expect(vs.map(titulo)).toEqual(['Amazon', 'X', 'Casera', 'Con menta', 'Tienda física'])
    expect(vs.map(x => detalle(x).replace(/\u00a0/g, ' '))).toEqual(['Una, 2,00 €', '', '2 horas, fría', 'Casera', ''])
    expect([opinion(v('a', { repetiria: 'si', leche: 'mejor_con' })), opinion(v('a', { leche: 'da_igual' })), opinion(v('a'))]).toEqual(['Lo repetiría, mejor con leche', 'Con leche o sin ella', ''])
  })
})

describe('tier list', () => {
  const fila = [v('a', { tier: 'S', orden: 0 }), v('b', { tier: 'S', orden: 1 }), v('c', { tier: 'S', orden: 2 }), v('x', { tier: 'B' }), v('n')]
  it('tiene siempre las seis filas', () => expect(tierList(fila).map(f => [f.tier, f.versiones.length])).toEqual([['S', 3], ['A', 0], ['B', 1], ['C', 0], ['D', 0], [null, 1]]))
  it('coloca donde se suelta tocando un solo documento', () => {
    for (const [antes, esperado] of [['a', 'xabc'], ['b', 'axbc'], ['c', 'abxc'], [null, 'abcx']] as const) {
      const c = mover(fila, 'x', 'S', antes)
      expect(c).toHaveLength(1)
      expect(tras(fila, c, 'S').join('')).toBe(esperado)
    }
  })
  it('reordena dentro de la fila y no escribe si no cambia nada', () => {
    expect(tras(fila, mover(fila, 'c', 'S', 'a'), 'S')).toEqual(['c', 'a', 'b'])
    expect(tras(fila, mover(fila, 'a', 'S', null), 'S')).toEqual(['b', 'c', 'a'])
    expect(mover(fila, 'c', 'S', null)).toEqual([])
    expect(mover(fila, 'a', 'S', 'a')).toEqual([])
    expect(mover(fila, 'n', null)).toEqual([])
    expect(mover(fila, 'nadie', 'S')).toEqual([])
  })
  it('renumera si dos tienen el mismo sitio', () => {
    const iguales = [v('a', { tier: 'S', orden: 1 }), v('b', { tier: 'S', orden: 1 }), v('x')]
    expect(tras(iguales, mover(iguales, 'x', 'S', 'b'), 'S')).toEqual(['a', 'x', 'b'])
  })
  it('aguanta muchos movimientos en el mismo hueco', () => {
    let vs = fila, turno = ['b', 'c']
    for (let i = 0; i < 200; i++) {
      const c = mover(vs, turno[1], 'S', turno[0])
      vs = vs.map(x => ({ ...x, ...c.find(y => y.id === x.id)?.cambio }))
      turno = [turno[1], turno[0]]
      expect(tras(vs, [], 'S')).toEqual(['a', ...turno])
    }
  })
  it('se puede volver a sin probar', () => expect(mover(fila, 'x', null)).toEqual([{ id: 'x', cambio: { tier: null, orden: 0 } }]))
})

describe('reponer', () => {
  it('lo que se acaba, salvo lo descartado, lo casero y lo que aún queda', () => {
    const r = reponer([
      v('poco', { tier: 'S', repetiria: 'si', existencias: 'queda_poco' }), v('nada', { tier: 'B', repetiria: 'si', existencias: 'no_queda' }),
      v('duda', { tier: 'A', repetiria: 'depende', existencias: 'no_queda' }), v('malo', { tier: 'D', repetiria: 'no', existencias: 'no_queda' }),
      v('hay', { tier: 'S', repetiria: 'si', existencias: 'queda' }), v('casa', { origen: 'casera', tier: 'S', existencias: 'no_queda' }), v('nuevo', { existencias: 'no_queda' }),
    ])
    expect(ids(r.comprar)).toEqual(['nada', 'duda', 'poco'])
    expect(ids(r.porProbar)).toEqual(['nuevo'])
  })
  it('da la vuelta con cada toque', () => expect((['queda', 'queda_poco', 'no_queda', null] as const).map(siguienteExistencias)).toEqual(['queda_poco', 'no_queda', 'queda', 'queda']))
})

describe('lista de tés', () => {
  const tes = [te('t1', { nombre: 'Sencha' }), te('t2', { nombre: 'Chai', tipo: 'negro', teina: 'si' }), te('t3', { nombre: 'Árbol' })]
  const vs = [
    v('1', { teId: 't2', tier: 'C', leche: 'mejor_con', existencias: 'no_queda', tienda: 'Amazon', miniatura: 'foto' }), v('2', { teId: 't2', tier: 'S', leche: 'mejor_sin', existencias: 'queda' }),
    v('3', { teId: 't1', leche: 'da_igual', existencias: 'queda_poco' }), v('4', { teId: 't3', origen: 'casera', existencias: null, ingredientes: [{ nombre: 'Limón', cantidad: '' }] }),
  ]
  const nombres = (f: Partial<Filtros> = {}) => listaTes(tes, vs, TIPOS_INICIALES, { ...SIN_FILTROS, ...f }).map(x => x.te.nombre)
  it('resume cada té', () => {
    expect(fichaDe(tes[1], vs)).toMatchObject({ mejorTier: 'S', existencias: 'queda', miniatura: 'foto' })
    expect(fichaDe(tes[2], vs).existencias).toBeNull()
    expect(fichaDe(te('solo'), vs)).toMatchObject({ mejorTier: null, versiones: [] })
  })
  it('ordena y filtra', () => {
    expect(nombres()).toEqual(['Árbol', 'Chai', 'Sencha'])
    expect(nombres({ tipos: ['negro'] })).toEqual(['Chai'])
    expect(nombres({ leche: 'con' })).toEqual(['Chai', 'Sencha'])
    expect(nombres({ teina: ['si'] })).toEqual(['Chai'])
    expect(nombres({ origen: 'casero' })).toEqual(['Árbol'])
  })
  it('las condiciones las tiene que cumplir la misma versión', () => expect(nombres({ leche: 'con', existencias: ['queda'] })).toEqual([]))
  it('busca sin tildes en té, tipo, tienda e ingredientes', () => {
    expect(['arbol', 'amazon CHAI', 'negro', 'limon', 'zzz'].map(texto => nombres({ texto }))).toEqual([['Árbol'], ['Chai'], ['Chai'], ['Árbol'], []])
  })
  it('filtra la tier list', () => expect(ids(filtrarVersiones(tes, vs, { ...SIN_FILTROS, tipos: ['negro'] }))).toEqual(['1', '2']))
})

describe('tipos de té', () => {
  it('no admite repetidos ni quitar los que se usan', () => {
    expect(añadirTipo(TIPOS_INICIALES, ' VERDE ', '#000')).toBeNull()
    expect(añadirTipo(TIPOS_INICIALES, 'Té frío', '#000')?.at(-1)).toEqual({ id: 'te-frio', nombre: 'Té frío', color: '#000' })
    expect(editarTipo(TIPOS_INICIALES, 'verde', { nombre: 'Negro' })).toBeNull()
    expect(editarTipo(TIPOS_INICIALES, 'verde', { nombre: 'verde' })?.[0].nombre).toBe('verde')
    expect(quitarTipo(TIPOS_INICIALES, 'verde', [te('a')])).toBeNull()
    expect(quitarTipo(TIPOS_INICIALES, 'negro', [te('a')])).toHaveLength(TIPOS_INICIALES.length - 1)
  })
})

describe('lo que se guarda', () => {
  const foto = { grande: 'G', miniatura: 'm' }
  it('un té nuevo va con su versión y su foto, al final de su fila', () => {
    const o = opsNuevoTe('t', 'v', { ...TE_VACIO, nombre: ' Chai ', tipo: 'negro' }, { ...VERSION_VACIA, tier: 'S' }, foto, [v('a', { tier: 'S', orden: 4 })], 9)
    expect(o.map(x => x.ruta)).toEqual(['tes/t', 'versiones/v', 'fotos/v'])
    expect(o[0]).toMatchObject({ datos: { nombre: 'Chai', creadoEn: 9 } })
    expect(o[1]).toMatchObject({ datos: { teId: 't', tier: 'S', orden: 5, miniatura: 'm' } })
  })
  it('editar solo escribe lo que cambia', () => {
    const a = v('a', { tier: 'B', tienda: 'X' })
    expect(opsEditarVersion(a, { ...a }, undefined, [a])).toEqual([])
    expect(opsEditarVersion(a, { ...a, notas: 'rico' }, undefined, [a])).toEqual([{ op: 'actualizar', ruta: 'versiones/a', datos: { notas: 'rico' } }])
    expect(opsEditarVersion(a, { ...a, tier: null }, null, [a])).toEqual([{ op: 'actualizar', ruta: 'versiones/a', datos: { tier: null, orden: 0, miniatura: null } }, { op: 'borrar', ruta: 'fotos/a' }])
    expect(opsEditarTe(te('t'), te('t'))).toEqual([])
  })
  it('borrar un té se lleva sus versiones y fotos, y nada más', () => {
    expect(opsBorrarTe('t', [v('a'), v('b', { teId: 'otro' })]).map(o => o.ruta)).toEqual(['tes/t', 'versiones/a', 'fotos/a'])
  })
})

it('el texto se lee sobre cualquier color de té', () => {
  expect(['#5e2c20', '#9c5a2b', '#b4472a', '#a33e5e', '#38332f'].map(tinta)).toEqual(Array(5).fill('#ffffff'))
  expect(['#a9b56f', '#e3d59c', '#dfb545', '#b3cccb'].map(tinta)).toEqual(Array(4).fill('#24211c'))
})

describe('importar y exportar', () => {
  const guardar = (ops: ReturnType<typeof opsImportar>) => {
    const d = ops.flat().filter(o => o.op === 'poner'), de = (c: string) => d.filter(o => o.ruta.startsWith(c + '/')).map(o => ({ ...o.datos, id: o.ruta.split('/')[1] }))
    return { tes: de('tes').map(leerTe), versiones: de('versiones').map(leerVersion), tipos: (de('ajustes')[0] as { tipos?: typeof TIPOS_INICIALES } | undefined)?.tipos }
  }
  const ids = () => { let n = 0; return () => `n${++n}` }
  const tes = [te('a', { nombre: 'Chai', tipo: 'negro', teina: 'si' }), te('b', { nombre: 'Agua', tipo: 'raro' })], tipos = [...TIPOS_INICIALES, { id: 'raro', nombre: 'Raro', color: '#123456' }]
  const vs = [v('1', { teId: 'a', tier: 'S', orden: 5, tienda: 'X', precio: 2 }), v('2', { teId: 'b', origen: 'casera', tier: 'S', orden: 1, existencias: null, ingredientes: [{ nombre: 'Limón', cantidad: '1' }] }), v('3', { teId: 'a', tier: 'S', orden: 0, tienda: 'Y' })]
  const copia = leerArchivo(JSON.stringify(exportar(tes, vs, tipos, new Map())))!
  it('una copia se recupera entera, con la tier list en su orden', () => {
    const r = guardar(opsImportar(planear(copia, [], []), copia, TIPOS_INICIALES, [], new Map(), ids(), 1))
    expect(r.tes.map(t => t.nombre).sort()).toEqual(['Agua', 'Chai'])
    expect(r.tipos?.at(-1)).toMatchObject({ nombre: 'Raro', color: '#123456' })
    expect(deMejorAPeor(r.versiones).map(x => x.tienda || 'casera')).toEqual(['Y', 'casera', 'X'])
    expect(r.versiones.every(x => r.tes.some(t => t.id === x.teId))).toBe(true)
  })
  it('importar dos veces no duplica, y lo nuevo se une al té que ya está', () => {
    expect(planear(copia, tes, vs).map(e => e.que)).toEqual(['repetida', 'repetida', 'repetida'])
    const a = leerArchivo(JSON.stringify({ app: 'TeaTogether', tes: [{ nombre: 'Té chai', tipo: 'Negro', versiones: [{ tienda: 'Z' }] }] }))!, p = planear(a, tes, vs)
    expect(p.map(e => e.que)).toEqual(['version'])
    expect(guardar(opsImportar(p, a, tipos, vs, new Map(), ids(), 1)).versiones[0].teId).toBe('a')
  })
  it('no se fía del archivo', () => {
    expect(['', '[]', '{"tes":[]}', 'null'].map(leerArchivo)).toEqual([null, null, null, null])
    const a = leerArchivo(JSON.stringify({ app: 'TeaTogether', tes: [null, { nombre: 3 }, { nombre: 'X', id: 'z', teina: 'mucha', versiones: [{ origen: 'nada', tier: 'Z', precio: 'gratis', enlace: 'javascript:alert(1)', foto: 'https://espia.com/x.png', otra: 1 }] }] }))!
    expect(a.tes).toHaveLength(1)
    expect(a.tes[0]).toMatchObject({ teina: null, versiones: [{ origen: 'fisica', tier: null, precio: null, enlace: null, foto: null }] })
    expect(a.tes[0]).not.toHaveProperty('id')
    expect(a.tes[0].versiones[0]).not.toHaveProperty('otra')
  })
})
