/* PROVISIONAL: solo para ver que la lógica funciona. Se sustituye entero cuando llegue el diseño. */
import { useMemo, useState } from 'react'
import { entrar, salir, useApp } from './lib/almacen'
import { comprado, ponerExistencias } from './lib/acciones'
import { listaTes, SIN_FILTROS } from './lib/lista'
import { etiqueta, reponer, siguienteExistencias } from './lib/versiones'

export function App() {
  const { fase, tes, versiones, tipos, correoRechazado, mensaje } = useApp(e => e)
  const [texto, setTexto] = useState('')
  const lista = useMemo(() => listaTes(tes, versiones, tipos, { ...SIN_FILTROS, texto }), [tes, versiones, tipos, texto])
  const { comprar } = useMemo(() => reponer(versiones), [versiones])
  if (fase === 'cargando') return <p>Cargando… {mensaje}</p>
  if (fase !== 'dentro') return <main>
    {fase === 'sinAcceso' && <p>{correoRechazado} no tiene acceso.</p>}
    <button onClick={entrar}>Entrar con Google</button>
    <p role="status">{mensaje}</p>
  </main>
  return <main>
    <h1>TeaTogether</h1>
    <p>Vista provisional. <button onClick={salir}>Salir</button></p>
    <input type="search" aria-label="Buscar" placeholder="Buscar" value={texto} onChange={e => setTexto(e.target.value)} />
    <h2>Tés</h2>
    {!lista.length && <p>No hay tés.</p>}
    <ul>{lista.map(f => <li key={f.te.id}>{f.te.nombre} ({f.mejorTier ?? 'sin probar'})
      <ul>{f.versiones.map(v => <li key={v.id}>{etiqueta(v)}: {v.tier ?? 'sin probar'} {v.existencias &&
        <button onClick={() => ponerExistencias(v, siguienteExistencias(v.existencias))}>{v.existencias.replace('_', ' ')}</button>}</li>)}</ul>
    </li>)}</ul>
    <h2>Reponer</h2>
    <ul>{comprar.map(v => <li key={v.id}>{tes.find(t => t.id === v.teId)?.nombre}, {etiqueta(v)} <button onClick={() => comprado(v)}>Comprado</button></li>)}</ul>
    <p role="status">{mensaje}</p>
  </main>
}
