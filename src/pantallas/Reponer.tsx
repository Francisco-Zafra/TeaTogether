import { useEffect, useMemo, useRef, useState } from 'react'
import type { Version } from '../lib/tipos'
import { avisar, useApp, useTazas } from '../lib/almacen'
import { comprado, ponerExistencias } from '../lib/acciones'
import { ir } from '../lib/nav'
import { SIN_TIPO } from '../lib/tiposTe'
import { reponer, titulo } from '../lib/versiones'
import { Cuadro, Enlace, Nivel, nombreExistencias } from '../ui/base'
import { Icono } from '../ui/iconos'

export function Reponer() {
  const tes = useApp(e => e.tes), versiones = useApp(e => e.versiones), tipos = useApp(e => e.tipos), tazaDe = useTazas()
  /** Recién comprados: siguen un momento en su sitio mientras se llena la taza. */
  const [llenos, setLlenos] = useState<{ v: Version; puesto: number }[]>([])
  const relojes = useRef<number[]>([])
  useEffect(() => () => relojes.current.forEach(clearTimeout), [])
  const { comprar, porProbar } = useMemo(() => reponer(versiones), [versiones])
  const lista = useMemo(() => {
    const l = comprar.filter(v => !llenos.some(x => x.v.id === v.id))
    for (const x of [...llenos].sort((a, b) => a.puesto - b.puesto)) l.splice(x.puesto, 0, x.v)
    return l
  }, [comprar, llenos])
  const teDe = (v: Version) => tes.find(t => t.id === v.teId), tipoDe = (v: Version) => tipos.find(t => t.id === teDe(v)?.tipo) ?? SIN_TIPO

  function compra(v: Version, puesto: number) {
    const antes = v.existencias!
    comprado(v)
    const quitar = () => setLlenos(l => l.filter(x => x.v.id !== v.id))
    if (puesto >= 0) { setLlenos(l => [...l, { v, puesto }]); relojes.current.push(window.setTimeout(quitar, 2200)) }
    avisar(`${teDe(v)?.nombre ?? 'El té'} ya está en casa`, () => { quitar(); ponerExistencias(v, antes) })
  }
  const Donde = ({ v }: { v: Version }) => v.enlace ? <Enlace a={v.enlace}>{titulo(v)}</Enlace> : <span>{titulo(v)}</span>
  const Boton = ({ v, puesto }: { v: Version; puesto: number }) => <button type="button" className="comprado" aria-label={`Comprado: ${teDe(v)?.nombre}`} onClick={() => compra(v, puesto)}><Icono que="hecho" t={16} />Comprado</button>

  return <div className="reponer">
    {lista.map((v, i) => {
      const lleno = llenos.some(x => x.v.id === v.id)
      return <article key={v.id} className={lleno ? 'lleno' : ''}>
        <Nivel queda={lleno ? 'queda' : v.existencias!} color={tipoDe(v).color} />
        <div><h2><button type="button" onClick={() => ir({ p: 'ficha', te: v.teId })}>{teDe(v)?.nombre}</button></h2><p>{lleno ? 'Ya está en casa' : nombreExistencias(v.existencias!)}</p>
          <div className="fila"><Donde v={v} />{!lleno && <Boton v={v} puesto={i} />}</div></div>
      </article>
    })}
    {!lista.length && <div className="nada"><Nivel queda="queda" color="#a9b56f" /><h2>No falta nada</h2><p>En casa quedan todos los tés que Elena repetiría.</p></div>}
    {porProbar.length > 0 && <section><h2>Quiere probar</h2>{porProbar.map(v => <div key={v.id} className="probar">
      <button type="button" aria-label={`Ver ${teDe(v)?.nombre}`} onClick={() => ir({ p: 'ficha', te: v.teId })}><Cuadro foto={v.miniatura} tipo={tipoDe(v)} taza={tazaDe(v.teId)} /></button>
      <div><strong>{teDe(v)?.nombre}</strong><Donde v={v} /></div><Boton v={v} puesto={-1} />
    </div>)}</section>}
  </div>
}
