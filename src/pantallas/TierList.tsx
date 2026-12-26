import { useEffect, useMemo, useRef, useState, type PointerEvent as Puntero, type RefObject } from 'react'
import { TIERS, type Tier, type Version } from '../lib/tipos'
import { useApp, useTazas } from '../lib/almacen'
import { moverATier } from '../lib/acciones'
import { filtrarVersiones, SIN_FILTROS, type Filtros } from '../lib/lista'
import { ir } from '../lib/nav'
import { SIN_TIPO } from '../lib/tiposTe'
import { tierList, titulo } from '../lib/versiones'
import { Cuadro } from '../ui/base'
import { BarraFiltros } from './Filtros'

let guardados: Filtros = SIN_FILTROS
/** `atajo`: se suelta en las letras del lateral, sin buscar la balda. */
interface Destino { fila: string; antes: string | null; atajo?: boolean }
interface Arrastre { id: string; ancho: number; alto: number; destino: Destino | null; marco: { left: number; top: number; height: number } }

/** Dónde caería: la fila que hay debajo y la primera pieza que queda a la derecha del dedo. */
function buscarDestino(x: number, y: number, id: string): Destino | null {
  const debajo = document.elementsFromPoint(x, y), atajo = debajo.map(e => e.closest<HTMLElement>('[data-atajo]')).find(Boolean)
  if (atajo) return { fila: atajo.dataset.atajo!, antes: null, atajo: true }
  const fila = debajo.map(e => e.closest<HTMLElement>('[data-tier]')).find(Boolean)
  if (!fila) return null
  for (const n of fila.querySelectorAll<HTMLElement>('[data-version]')) {
    const r = n.getBoundingClientRect()
    if (n.dataset.version !== id && y < r.bottom && x < r.left + r.width / 2) return { fila: fila.dataset.tier!, antes: n.dataset.version! }
  }
  return { fila: fila.dataset.tier!, antes: null }
}

export function TierList({ cuerpo }: { cuerpo: RefObject<HTMLElement | null> }) {
  const tes = useApp(e => e.tes), versiones = useApp(e => e.versiones), tipos = useApp(e => e.tipos), tazaDe = useTazas()
  const [f, setF] = useState(guardados), [a, setA] = useState<Arrastre | null>(null)
  const filas = useMemo(() => tierList(filtrarVersiones(tes, versiones, f)), [tes, versiones, f])
  const fantasma = useRef<HTMLDivElement>(null), punto = useRef({ x: 0, y: 0 }), activo = useRef(false), movido = useRef(false), cancelar = useRef<() => void>(undefined)
  useEffect(() => () => cancelar.current?.(), [])
  // Puesto desde el principio: si se añade ya con el dedo encima, algunos móviles no dejan parar el desplazamiento.
  const estanteria = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const e = estanteria.current, quieto = (t: TouchEvent) => { if (activo.current && t.cancelable) t.preventDefault() }
    e?.addEventListener('touchmove', quieto, { passive: false })
    return () => e?.removeEventListener('touchmove', quieto)
  }, [])
  const colocar = () => { if (fantasma.current) fantasma.current.style.transform = `translate(${punto.current.x}px, ${punto.current.y}px) translate(-50%, -60%)` }
  useEffect(colocar)

  /** Con ratón, al mover; con el dedo, manteniendo pulsado, para que deslizar siga desplazando la página. */
  function coger(e: Puntero<HTMLElement>, id: string) {
    movido.current = false
    if (e.button || cancelar.current) return
    const pieza = e.currentTarget.querySelector('.cuadro')!.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, dedo = e.pointerType !== 'mouse', idPuntero = e.pointerId
    let destino: Destino | null = null, cuadro = 0
    punto.current = { x: x0, y: y0 }
    const empezar = () => {
      activo.current = movido.current = true
      if (dedo) navigator.vibrate?.(12)
      const m = cuerpo.current!.getBoundingClientRect()
      setA({ id, ancho: pieza.width, alto: pieza.height, destino: null, marco: { left: m.left, top: m.top, height: m.height } })
      const paso = () => {
        // Cerca de los bordes, la página avanza sola.
        const c = cuerpo.current, r = c?.getBoundingClientRect(), { x, y } = punto.current
        if (c && r && !destino?.atajo) { const d = y > r.bottom - 60 ? y - r.bottom + 60 : y < r.top + 60 ? y - r.top - 60 : 0; if (d) c.scrollTop += Math.max(-10, Math.min(10, d / 5)) }
        const nuevo = buscarDestino(x, y, id)
        if (nuevo?.fila !== destino?.fila || nuevo?.antes !== destino?.antes || nuevo?.atajo !== destino?.atajo) { destino = nuevo; setA(s => s && { ...s, destino: nuevo }) }
        cuadro = requestAnimationFrame(paso)
      }
      paso()
    }
    const reloj = dedo ? window.setTimeout(empezar, 260) : 0
    const mueve = (m: PointerEvent) => {
      if (m.pointerId !== idPuntero) return
      punto.current = { x: m.clientX, y: m.clientY }
      if (activo.current) { colocar(); return }
      if (Math.hypot(m.clientX - x0, m.clientY - y0) < (dedo ? 12 : 6)) return
      if (dedo) fin(); else empezar()
    }
    const fin = () => {
      clearTimeout(reloj); cancelAnimationFrame(cuadro); activo.current = false; cancelar.current = undefined; setA(null)
      removeEventListener('pointermove', mueve); removeEventListener('pointerup', suelta); removeEventListener('pointercancel', fin)
    }
    const suelta = (m: PointerEvent) => {
      if (m.pointerId !== idPuntero) return
      const d = activo.current ? buscarDestino(m.clientX, m.clientY, id) : null
      fin()
      // En la letra de su propio tier no hay nada que cambiar.
      if (d && !(d.atajo && versiones.find(v => v.id === id)?.tier === d.fila)) moverATier(id, d.fila ? d.fila as Tier : null, d.antes)
    }
    cancelar.current = fin
    addEventListener('pointermove', mueve); addEventListener('pointerup', suelta); addEventListener('pointercancel', fin)
  }

  const tipoDe = (v: Version) => tipos.find(t => t.id === tes.find(x => x.id === v.teId)?.tipo) ?? SIN_TIPO
  const cogida = a && versiones.find(v => v.id === a.id)
  return <>
    <BarraFiltros cuales={['tipos', 'origen']} f={f} poner={x => { guardados = x; setF(x) }} tipos={tipos} />
    <div ref={estanteria} className={`estanteria ${a ? 'arrastrando' : ''}`}>{filas.map(({ tier, versiones: vs }) =>
      <section key={tier ?? ''} data-tier={tier ?? ''} aria-label={tier ? `Tier ${tier}` : 'Sin probar'} className={`balda ${tier === 'S' ? 'grande' : ''} ${vs.length ? '' : 'vacia'} ${a?.destino?.fila === (tier ?? '') ? 'encima' : ''}`}>
        {!tier && <h2>Sin probar</h2>}
        <div className="tabla"><span className={`letra t${tier}`} aria-hidden="true">{tier}</span>
          <div className="piezas">{vs.map(v => {
            const nombre = tes.find(t => t.id === v.teId)?.nombre ?? ''
            return <button key={v.id} type="button" data-version={v.id} aria-label={`${nombre}, ${titulo(v)}`} className={`${a?.id === v.id ? 'cogida' : ''} ${a?.destino?.antes === v.id ? 'aparta' : ''}`}
              onPointerDown={e => coger(e, v.id)} onContextMenu={e => e.preventDefault()} onClick={() => { if (!movido.current) ir({ p: 'ficha', te: v.teId }) }}>
              <Cuadro foto={v.miniatura} tipo={tipoDe(v)} taza={tazaDe(v.teId)} /><strong>{nombre}</strong>
            </button>
          })}</div>
        </div>
      </section>)}
      <p className="ayuda">Mantén pulsado un té para cambiarlo de sitio.</p>
    </div>
    {a && <div className="atajos" aria-hidden="true" style={a.marco}>{TIERS.map(t => <span key={t} data-atajo={t} className={`letra t${t} ${a.destino?.atajo && a.destino.fila === t ? 'elegida' : ''}`}>{t}</span>)}</div>}
    {a && cogida && <div ref={fantasma} className={`fantasma ${a.destino?.atajo ? 'aparte' : ''}`} style={{ width: a.ancho, height: a.alto }}><Cuadro foto={cogida.miniatura} tipo={tipoDe(cogida)} taza={tazaDe(cogida.teId)} /></div>}
  </>
}
