import { useEffect, useState } from 'react'
import type { TipoTe } from '../lib/tipos'
import { avisar, salir, useApp } from '../lib/almacen'
import { añadirTipo, editarTipo, quitarTipo } from '../lib/acciones'
import { COLORES, usosDe } from '../lib/tiposTe'
import { descargarCopia, importar, planDe } from '../lib/archivo'
import { leerArchivo, type Archivo, type Entrada } from '../lib/respaldo'
import { titulo } from '../lib/versiones'
import { Pregunta } from '../ui/base'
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
    <Copia />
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

const QUE = { nuevo: 'Nuevo', version: 'Otra versión', repetida: 'Ya está' }
function Copia() {
  const [carga, setCarga] = useState<{ archivo: Archivo; plan: Entrada[] } | null>(null), [ocupado, setOcupado] = useState(false)
  const nuevas = carga?.plan.filter(e => e.que !== 'repetida').length ?? 0
  async function abrir(f: File | undefined) {
    if (!f) return
    const archivo = leerArchivo(await f.text())
    if (archivo?.tes.length) setCarga({ archivo, plan: planDe(archivo) }); else avisar(archivo ? 'El archivo no trae ningún té' : 'Ese archivo no es de TeaTogether')
  }
  async function meter() {
    if (!carga) return
    const { archivo, plan } = carga
    setCarga(null); setOcupado(true)
    const guardado = importar(archivo, plan)
    // Sin conexión no hay respuesta hasta que vuelve: no se deja el botón bloqueado.
    setTimeout(() => setOcupado(false), 1500)
    try { await guardado; avisar(nuevas === 1 ? 'Importado' : `Importados: ${nuevas}`) } catch (e) { console.error(e); avisar('No se ha podido importar todo. Vuelve a intentarlo: lo repetido se salta') }
  }
  return <section className="copia"><h2>Copia de los tés</h2>
    <div className="fila"><label className="texto">{ocupado ? 'Importando…' : 'Importar'}<input type="file" accept=".json,application/json" disabled={ocupado} onChange={e => { void abrir(e.target.files?.[0]); e.target.value = '' }} /></label>
      <button type="button" className="texto" onClick={() => descargarCopia().catch(e => { console.error(e); avisar('No se ha podido exportar') })}>Exportar</button></div>
    {carga && <Pregunta titulo={nuevas ? '¿Añadir estos tés?' : 'Ya los tienes todos'} si="Añadir" suave alCerrar={() => setCarga(null)} alAceptar={nuevas ? () => void meter() : undefined}>
      <ul className="plan">{carga.plan.map((e, i) => <li key={i} className={e.que}><strong>{e.te.nombre}</strong><span>{titulo({ ...e.version, id: '', teId: '', miniatura: null, creadaEn: 0 })}</span><em>{QUE[e.que]}</em></li>)}</ul>
    </Pregunta>}
  </section>
}
