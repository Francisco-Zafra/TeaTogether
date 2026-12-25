import { useEffect, useState } from 'react'
import type { TipoTe } from '../lib/tipos'
import { avisar, salir, useApp } from '../lib/almacen'
import { añadirTipo, editarTipo, quitarTipo } from '../lib/acciones'
import { COLORES, usosDe } from '../lib/tiposTe'
import { Icono } from '../ui/iconos'

export function Ajustes() {
  const tipos = useApp(e => e.tipos), tes = useApp(e => e.tes), cuenta = useApp(e => e.cuenta)
  const [abierto, setAbierto] = useState('')
  function nuevo() {
    let nombre = 'Tipo nuevo'
    for (let n = 2; !añadirTipo(nombre, '#cc9440'); n++) nombre = `Tipo nuevo ${n}`
  }
  return <div className="ajustes">
    <h2>Tipos de té</h2>
    <ul>{tipos.map(t => <Tipo key={t.id} t={t} usos={usosDe(t.id, tes)} abierto={abierto === t.id} abrir={() => setAbierto(abierto === t.id ? '' : t.id)} />)}</ul>
    <button type="button" className="texto" onClick={nuevo}>Añadir un tipo</button>
    <div className="fila cuenta"><span>Has entrado como {cuenta?.nombre}</span><button type="button" className="texto" onClick={salir}>Cerrar sesión</button></div>
  </div>
}

function Tipo({ t, usos, abierto, abrir }: { t: TipoTe; usos: number; abierto: boolean; abrir: () => void }) {
  const [nombre, setNombre] = useState(t.nombre)
  useEffect(() => setNombre(t.nombre), [t.nombre])
  function guardar() {
    if (nombre.trim() === t.nombre) { setNombre(t.nombre); return }
    if (editarTipo(t.id, { nombre })) return
    avisar(nombre.trim() ? 'Ya hay un tipo con ese nombre' : 'El tipo necesita un nombre'); setNombre(t.nombre)
  }
  return <li>
    <div className="tipo"><button type="button" aria-label={`Color de ${t.nombre}`} aria-expanded={abierto} onClick={abrir}><i className="cuenco" style={{ background: t.color }} /></button>
      <input aria-label="Nombre del tipo" value={nombre} onChange={e => setNombre(e.target.value)} onBlur={guardar} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} />
      {usos ? <span>{usos === 1 ? '1 té' : `${usos} tés`}</span> : <button type="button" className="icono" aria-label={`Quitar ${t.nombre}`} onClick={() => quitarTipo(t.id)}><Icono que="quitar" t={16} /></button>}</div>
    {abierto && <div role="group" aria-label="Color de la infusión" className="colores">{COLORES.map(c => <button key={c} type="button" aria-label={c} aria-pressed={c === t.color} onClick={() => editarTipo(t.id, { color: c })}><i className="cuenco" style={{ background: c }} /></button>)}</div>}
  </li>
}
