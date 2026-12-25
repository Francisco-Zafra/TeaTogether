import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cerrarAviso, entrar, useApp } from './lib/almacen'
import { ir, useNav, volver, type Pestaña } from './lib/nav'
import { Volver } from './ui/base'
import { Icono, IconoBarra } from './ui/iconos'
import { Tes } from './pantallas/Tes'
import { Ficha } from './pantallas/Ficha'
import { TierList } from './pantallas/TierList'
import { Reponer } from './pantallas/Reponer'
import { Formulario } from './pantallas/Formulario'
import { Ajustes } from './pantallas/Ajustes'

const PESTAÑAS: [Pestaña, string][] = [['tes', 'Tés'], ['tier', 'Tier list'], ['reponer', 'Reponer']]
const BASE = import.meta.env.BASE_URL

export function App() {
  const fase = useApp(e => e.fase)
  return <div className="app">
    {fase === 'cargando' ? <Cargando /> : fase === 'dentro' ? <Dentro /> : <Acceso />}
    <Aviso />
  </div>
}

function Cargando() {
  return <div className="cargando" role="status" aria-label="Cargando"><img src={BASE + 'iconos/logo.svg'} alt="" width="96" height="96" /></div>
}

function Acceso() {
  const rechazada = useApp(e => e.fase === 'sinAcceso'), correo = useApp(e => e.correoRechazado)
  return <main className="acceso">
    <img src={BASE + 'acceso.jpg'} alt="" />
    <div>
      <h1><img src={BASE + 'iconos/logo.svg'} alt="" />TeaTogether</h1>
      {rechazada
        ? <><p role="alert">{correo} no está autorizada. TeaTogether es solo para Fran y Elena.</p><button type="button" className="boton hueco" onClick={entrar}>Probar con otra cuenta</button></>
        : <><p>Los tés que prueba Elena, qué le parecen y cuáles faltan en casa.</p><button type="button" className="boton" onClick={entrar}>Entrar con Google</button></>}
    </div>
  </main>
}

const alturas = new Map<string, number>()
function Dentro() {
  const { pantalla, pestaña, n } = useNav(), sinRed = useApp(e => e.sinRed)
  const cuerpo = useRef<HTMLElement>(null), clave = `${n}${JSON.stringify(pantalla)}`
  useLayoutEffect(() => {
    const c = cuerpo.current
    if (c) c.scrollTop = alturas.get(clave) ?? 0
    // Al ir hacia delante, lo que hubiera más allá ya no vale.
    for (const k of alturas.keys()) if (parseInt(k) > n) alturas.delete(k)
  }, [clave, n])
  const p = pantalla.p, titulo = PESTAÑAS.find(x => x[0] === p)?.[1]
  return <>
    {sinRed && <p className="sin-red" role="status">Sin conexión. Los cambios se enviarán al volver.</p>}
    {titulo && <header className="cabecera"><h1>{titulo}</h1>
      <button type="button" className="icono" aria-label="Añadir un té" onClick={() => ir({ p: 'form' })}><Icono que="mas" t={27} /></button>
      <button type="button" className="icono" aria-label="Ajustes" onClick={() => ir({ p: 'ajustes' })}><Icono que="ajustes" /></button>
    </header>}
    {p === 'ajustes' && <header className="cabecera corta"><Volver al={volver} /><h1>Ajustes</h1></header>}
    {pantalla.p === 'form'
      ? <Formulario key={clave} idTe={pantalla.te} idVersion={pantalla.version} />
      : <main ref={cuerpo} key={clave} onScroll={e => alturas.set(clave, e.currentTarget.scrollTop)}>
        {p === 'tes' && <Tes />}{pantalla.p === 'ficha' && <Ficha id={pantalla.te} />}{p === 'tier' && <TierList cuerpo={cuerpo} />}{p === 'reponer' && <Reponer />}{p === 'ajustes' && <Ajustes />}
      </main>}
    {(titulo || p === 'ficha') && <nav className="barra" aria-label="Secciones">{PESTAÑAS.map(([id, t]) =>
      <button key={id} type="button" aria-current={pestaña === id ? 'page' : undefined} onClick={() => ir({ p: id })}><IconoBarra que={id} />{t}</button>)}</nav>}
  </>
}

function Aviso() {
  const aviso = useApp(e => e.aviso), [visto, setVisto] = useState(aviso)
  useEffect(() => { if (aviso) setVisto(aviso) }, [aviso])
  return <div className={`aviso ${aviso ? 'visible' : ''}`} role="status" inert={!aviso}>
    {(aviso ?? visto) && <><span>{(aviso ?? visto)!.texto}</span>{(aviso ?? visto)!.deshacer && <button type="button" onClick={() => { aviso?.deshacer?.(); cerrarAviso() }}>Deshacer</button>}</>}
  </div>
}
