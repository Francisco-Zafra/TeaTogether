import { useMemo, useState } from 'react'
import { useApp, useTazas } from '../lib/almacen'
import { ir } from '../lib/nav'
import { cuantosFiltros, listaTes, SIN_FILTROS, type Filtros } from '../lib/lista'
import { SIN_TIPO } from '../lib/tiposTe'
import { esCasera } from '../lib/versiones'
import { Cuadro, Letra, nombreExistencias } from '../ui/base'
import { TazaBonita } from '../ui/tazas'
import { Icono } from '../ui/iconos'
import { BarraFiltros } from './Filtros'

// Se conservan al entrar en una ficha y volver.
let guardados: Filtros = SIN_FILTROS

export function Tes() {
  const tes = useApp(e => e.tes), versiones = useApp(e => e.versiones), tipos = useApp(e => e.tipos), tazaDe = useTazas()
  const [f, setF] = useState(guardados)
  const poner = (x: Filtros) => { guardados = x; setF(x) }
  const lista = useMemo(() => listaTes(tes, versiones, tipos, f), [tes, versiones, tipos, f])
  if (!tes.length) return <div className="vacio-tes">
    <div className="balda-sola" aria-hidden="true" />
    <div className="mensaje"><h2>La balda está vacía</h2><p>Añade el primer té. Basta con el nombre y el tipo.</p><button type="button" className="boton" onClick={() => ir({ p: 'form' })}>Añadir un té</button></div>
  </div>
  return <>
    <label className="buscador"><Icono que="buscar" t={20} /><input type="search" aria-label="Buscar un té" placeholder="Buscar un té" enterKeyHint="search" value={f.texto} onChange={e => poner({ ...f, texto: e.target.value })} /></label>
    <BarraFiltros cuales={['tipos', 'leche', 'existencias', 'origen']} f={f} poner={poner} tipos={tipos} />
    <ul className="lista">{lista.map(x => {
      const tipo = tipos.find(t => t.id === x.te.tipo) ?? SIN_TIPO, n = x.versiones.length
      return <li key={x.te.id}><button type="button" onClick={() => ir({ p: 'ficha', te: x.te.id })}>
        <Cuadro foto={x.miniatura} tipo={tipo} taza={tazaDe(x.te.id)} />
        <span className="datos"><strong>{x.te.nombre}</strong><span className="con-taza">{x.miniatura && <TazaBonita cual={tazaDe(x.te.id)} color={tipo.color} />}<span><span>{tipo.nombre}{n > 1 && `, ${n} versiones`}</span>
          {x.existencias ? <span className={x.existencias === 'queda' ? '' : 'falta'}>{nombreExistencias(x.existencias)}</span> : n > 0 && x.versiones.every(esCasera) && <span>Casera</span>}</span></span></span>
        <Letra v={x.versiones[0]} />
      </button></li>
    })}</ul>
    {!lista.length && <div className="mensaje arriba"><h2>Ningún té coincide</h2><p>Prueba con otro nombre o quita algún filtro.</p>
      <button type="button" className="texto" onClick={() => poner(SIN_FILTROS)}>{cuantosFiltros(f) ? 'Quitar búsqueda y filtros' : 'Quitar la búsqueda'}</button></div>}
  </>
}
