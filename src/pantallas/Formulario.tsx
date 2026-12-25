import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TIERS, type DatosTe, type DatosVersion, type Leche, type Origen, type Repetiria } from '../lib/tipos'
import { avisar, leer, useApp, useFoto } from '../lib/almacen'
import { añadirVersion, borrarTe, borrarVersion, crearTe, editarTe, editarVersion } from '../lib/acciones'
import { prepararFoto } from '../lib/foto'
import { ir, ponerGuardia, volver } from '../lib/nav'
import type { Foto } from '../lib/operaciones'
import { leerEnlace, leerPrecio, tiendaDe } from '../lib/texto'
import { SIN_TIPO } from '../lib/tiposTe'
import { conMismoEnlace, erroresTe, parecidos, TE_VACIO, VERSION_VACIA } from '../lib/versiones'
import { Campo, EXISTENCIAS, Opciones, Pregunta, Taza, TEINA, Volver } from '../ui/base'
import { Icono } from '../ui/iconos'

const ORIGENES: [Origen, string][] = [['fisica', 'Tienda'], ['online', 'Online'], ['casera', 'Casera']]
const REPETIR: [Repetiria, string][] = [['si', 'Sí'], ['depende', 'Depende'], ['no', 'No']]
const LECHE: [Leche, string][] = [['mejor_con', 'Mejor con'], ['mejor_sin', 'Mejor sin'], ['da_igual', 'Da igual']]
const LINEA_VACIA = { nombre: '', cantidad: '' }

/** Té nuevo, otra versión de un té (`idTe`) o editar una versión (`idVersion`). */
export function Formulario({ idTe, idVersion }: { idTe?: string; idVersion?: string }) {
  // Se parte de lo que había al abrir: si el otro cambia algo mientras, al guardar no se pisa.
  const [inicial] = useState(() => {
    const e = leer(), version = e.versiones.find(v => v.id === idVersion), te = e.tes.find(t => t.id === (version?.teId ?? idTe))
    const hermana = !version && te ? e.versiones.find(v => v.teId === te.id) : undefined
    const d: DatosVersion = version ?? { ...VERSION_VACIA, origen: hermana?.origen === 'casera' ? 'casera' : 'fisica' }
    return { version, te, d: d.ingredientes.length ? d : { ...d, ingredientes: [LINEA_VACIA, LINEA_VACIA] } }
  })
  const { version } = inicial
  const tes = useApp(e => e.tes), versiones = useApp(e => e.versiones), tipos = useApp(e => e.tipos)
  const [te, setTe] = useState<DatosTe>(inicial.te ?? TE_VACIO), [d, setD] = useState(inicial.d)
  /** Té al que se añade la versión; null si es nuevo. */
  const [unido, setUnido] = useState(version ? null : inicial.te ?? null)
  const [precio, setPrecio] = useState(d.precio === null ? '' : d.precio.toFixed(2).replace('.', ',')), [enlace, setEnlace] = useState(d.enlace ?? '')
  const [foto, setFoto] = useState<Foto | null | undefined>(undefined), [preparando, setPreparando] = useState(false)
  const [distintos, setDistintos] = useState<string[]>([]), [tocado, setTocado] = useState(false), [pregunta, setPregunta] = useState<'salir' | 'borrar' | null>(null)
  const guardada = useFoto(version)

  const cambiaTe = (p: Partial<DatosTe>) => { setTocado(true); setTe(x => ({ ...x, ...p })) }
  const cambia = (p: Partial<DatosVersion>) => { setTocado(true); setD(x => ({ ...x, ...p })) }
  useEffect(() => {
    ponerGuardia(tocado ? () => { setPregunta('salir'); return true } : null)
    return () => ponerGuardia(null)
  }, [tocado])

  const casera = d.origen === 'casera', online = d.origen === 'online'
  const tipo = tipos.find(t => t.id === (unido ?? te).tipo) ?? SIN_TIPO
  const hermanas = version ? versiones.filter(v => v.teId === version.teId).length : 0
  const parecido = !version && !unido ? parecidos(te.nombre, tes).find(t => !distintos.includes(t.id)) : undefined
  const enlaceLimpio = leerEnlace(enlace), precioLeido = leerPrecio(precio)
  const malEnlace = !casera && enlace.trim() && !enlaceLimpio ? 'Pega un enlace que empiece por https://' : null
  const malPrecio = !casera && precioLeido === undefined ? 'Escríbelo así: 4,50' : null
  const repetido = !casera && enlaceLimpio ? conMismoEnlace(enlaceLimpio, versiones, version?.id) : undefined
  const falta = unido ? [] : Object.keys(erroresTe(te))
  const aviso = falta.length ? `Falta ${falta.map(x => `el ${x}`).join(' y ')}` : malEnlace ? 'Revisa el enlace' : malPrecio ? 'Revisa el precio' : preparando ? 'Preparando la foto…' : ''
  const vista = foto === undefined ? guardada ?? version?.miniatura ?? null : foto?.grande ?? null

  async function elegirFoto(f: File | undefined) {
    if (!f) return
    setPreparando(true); setTocado(true)
    try { setFoto(await prepararFoto(f)) } catch (e) { console.error(e); avisar('No se ha podido leer esa foto') }
    setPreparando(false)
  }
  function guardar() {
    if (aviso) return
    const datos: DatosVersion = { ...d, precio: precioLeido ?? null, enlace: enlaceLimpio }
    ponerGuardia(null)
    if (version) { if (inicial.te) editarTe(inicial.te, te); editarVersion(version, datos, foto); volver() }
    else if (unido) { añadirVersion(unido.id, datos, foto ?? null); if (idTe) volver(); else ir({ p: 'ficha', te: unido.id }, true) }
    else ir({ p: 'ficha', te: crearTe(te, datos, foto ?? null) }, true)
  }
  const cambiaIngrediente = (n: number, p: Partial<typeof LINEA_VACIA>) => cambia({ ingredientes: d.ingredientes.map((x, i) => i === n ? { ...x, ...p } : x) })
  const texto = (t: string, k: 'marca' | 'tienda' | 'nombre' | 'tiempo', ejemplo = '') => <Campo titulo={t}>{id => <input id={id} value={d[k]} placeholder={ejemplo} onChange={e => cambia({ [k]: e.target.value })} />}</Campo>

  return <>
    <header className="cabecera corta"><Volver al={volver} /><h1>{version ? 'Editar' : 'Añadir'}</h1></header>
    <main><form id="te" className="formulario" noValidate autoComplete="off" onSubmit={e => { e.preventDefault(); guardar() }}>
      <div role="group" aria-label="Origen" className="origen">{ORIGENES.map(([v, t]) => <button key={v} type="button" aria-pressed={d.origen === v} onClick={() => cambia({ origen: v })}>{t}</button>)}</div>
      <div className="arriba-form">
        <div>
          <label className="foto" style={{ background: tipo.color }}>{vista ? <img src={vista} alt="Foto elegida" /> : <Taza color={tipo.color} />}
            <input type="file" accept="image/*" aria-label={vista ? 'Cambiar la foto' : 'Añadir una foto'} onChange={e => { void elegirFoto(e.target.files?.[0]); e.target.value = '' }} /></label>
          {vista ? <button type="button" className="texto suave" onClick={() => { setTocado(true); setFoto(null) }}>Quitar foto</button> : <span className="pie-foto"><Icono que="camara" t={18} />Foto</span>}
        </div>
        {unido ? <p className="unido"><span>Otra versión de</span>{unido.nombre}</p> : <div className="pila">
          <Campo titulo="Nombre">{id => <input id={id} className="nombre" value={te.nombre} autoFocus={!version} autoCapitalize="sentences" onChange={e => cambiaTe({ nombre: e.target.value })} />}</Campo>
          <Campo titulo="Sabor">{id => <input id={id} value={te.sabor} placeholder="Canela y cardamomo" onChange={e => cambiaTe({ sabor: e.target.value })} />}</Campo>
        </div>}
      </div>
      {parecido && <div role="status" className="ya"><span>Ya tienes {parecido.nombre}. ¿Es otra versión?</span>
        <div className="fila"><button type="button" className="texto" onClick={() => setUnido(parecido)}>Sí, otra versión</button><button type="button" className="texto" onClick={() => setDistintos(l => [...l, parecido.id])}>No, es otro té</button></div></div>}
      {!unido && <>
        <div className="campo"><span className="titulo">Tipo</span><Opciones que="Tipo" extra="tipos" valor={te.tipo} poner={t => t && cambiaTe({ tipo: t })} ops={tipos.map(t => [t.id, <><i className="cuenco" style={{ background: t.color }} />{t.nombre}</>] as const)} /></div>
        <div className="campo"><span className="titulo">Teína</span><Opciones que="Teína" soltar valor={te.teina} poner={teina => cambiaTe({ teina })} ops={TEINA} /></div>
        {hermanas > 1 && <p className="nota">Nombre, sabor, tipo y teína cambian en las {hermanas} versiones.</p>}
      </>}
      <hr />
      {casera ? <>
        {texto('Nombre de esta receta', 'nombre', 'Con jengibre')}
        <div className="campo"><span className="titulo">Ingredientes</span>{d.ingredientes.map((x, n) => <div key={n} className="ingrediente">
          <input aria-label={`Ingrediente ${n + 1}`} value={x.nombre} placeholder={n ? '' : 'Limón'} onChange={e => cambiaIngrediente(n, { nombre: e.target.value })} /><input aria-label={`Cantidad ${n + 1}`} value={x.cantidad} placeholder={n ? '' : '1/2'} onChange={e => cambiaIngrediente(n, { cantidad: e.target.value })} />
          <button type="button" className="icono" aria-label={`Quitar ingrediente ${n + 1}`} onClick={() => cambia({ ingredientes: d.ingredientes.filter((_, i) => i !== n) })}><Icono que="quitar" t={16} /></button></div>)}
          <button type="button" className="texto" onClick={() => cambia({ ingredientes: [...d.ingredientes, LINEA_VACIA] })}>Añadir ingrediente</button></div>
        <Campo titulo="Preparación">{id => <Largo id={id} valor={d.preparacion} poner={preparacion => cambia({ preparacion })} />}</Campo>
        <div className="dos">{texto('Tiempo', 'tiempo', '10 minutos')}<div className="campo"><span className="titulo">Se toma</span><Opciones que="Se toma" soltar valor={d.servir} poner={servir => cambia({ servir })} ops={[['caliente', 'Caliente'], ['fria', 'Fría']]} /></div></div>
      </> : <>
        {!online && texto('Tienda', 'tienda')}
        <Campo titulo="Enlace" error={malEnlace}>{(id, malo) => <input id={id} type="url" inputMode="url" aria-describedby={malo} value={enlace} placeholder="Pégalo aquí" onChange={e => { setTocado(true); setEnlace(e.target.value) }}
          onBlur={() => { if (enlaceLimpio) { setEnlace(enlaceLimpio); if (!d.tienda) cambia({ tienda: tiendaDe(enlaceLimpio) }) } }} />}</Campo>
        {repetido && <p className="nota">Ese enlace ya está en {tes.find(t => t.id === repetido.teId)?.nombre}.</p>}
        {online && texto('Tienda', 'tienda')}
        <div className="dos">{texto('Marca', 'marca')}<Campo titulo="Precio (€)" error={malPrecio}>{(id, malo) => <input id={id} inputMode="decimal" aria-describedby={malo} value={precio} onChange={e => { setTocado(true); setPrecio(e.target.value) }} />}</Campo></div>
        <div className="campo"><span className="titulo">En casa</span><Opciones que="En casa" extra="repartidas" roja valor={d.existencias} poner={e => e && cambia({ existencias: e })} ops={EXISTENCIAS} /></div>
      </>}
      <hr />
      <h2>¿Qué tal está?</h2>
      <div role="group" aria-label="Tier" className="tiers"><button type="button" aria-pressed={!d.tier} onClick={() => cambia({ tier: null })}>Sin probar</button>{TIERS.map(t => <button key={t} type="button" aria-pressed={d.tier === t} className={`letra t${t}`} onClick={() => cambia({ tier: t })}>{t}</button>)}</div>
      {(d.tier || d.repetiria || d.leche || d.notas) && <>
        <div className="campo linea"><span className="titulo">¿Lo repetiría?</span><Opciones que="¿Lo repetiría?" extra="repartidas" soltar valor={d.repetiria} poner={repetiria => cambia({ repetiria })} ops={REPETIR} /></div>
        <div className="campo linea"><span className="titulo">Leche</span><Opciones que="Leche" extra="repartidas" soltar valor={d.leche} poner={leche => cambia({ leche })} ops={LECHE} /></div>
      </>}
      <Campo titulo="Notas">{id => <Largo id={id} valor={d.notas} ejemplo="Por qué le gusta o por qué no" poner={notas => cambia({ notas })} />}</Campo>
      {version && <button type="button" className="texto suave" onClick={() => setPregunta('borrar')}>{hermanas > 1 ? 'Borrar esta versión' : 'Borrar té'}</button>}
    </form></main>
    <footer className="guardar"><span role="status">{aviso}</span><button type="submit" form="te" className="boton" disabled={!!aviso}>Guardar</button></footer>
    {pregunta === 'salir' && <Pregunta titulo="¿Salir sin guardar?" texto="Se pierde lo que has escrito." si="Salir" alCerrar={() => setPregunta(null)} alAceptar={() => { ponerGuardia(null); volver() }} />}
    {pregunta === 'borrar' && version && <Pregunta titulo={hermanas > 1 ? '¿Borrar esta versión?' : `¿Borrar ${te.nombre}?`} texto="Se borran también sus notas y su foto." si="Borrar" alCerrar={() => setPregunta(null)} alAceptar={() => {
      ponerGuardia(null)
      if (hermanas > 1) { borrarVersion(version.id); volver() } else { borrarTe(version.teId); history.go(-2) }
    }} />}
  </>
}

/** Texto que crece con lo que se escribe. */
function Largo({ id, valor, poner, ejemplo }: { id: string; valor: string; poner: (v: string) => void; ejemplo?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => { const t = ref.current; if (t) { t.style.height = '0'; t.style.height = `${t.scrollHeight + 1}px` } }, [valor])
  return <textarea ref={ref} id={id} rows={1} value={valor} placeholder={ejemplo} onChange={e => poner(e.target.value)} />
}
