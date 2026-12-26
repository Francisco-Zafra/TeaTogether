import { useEffect, useMemo, useState } from 'react'
import { useApp, useFoto, useTazas } from '../lib/almacen'
import { borrarTe, ponerExistencias } from '../lib/acciones'
import { tinta } from '../lib/color'
import { ir, volver } from '../lib/nav'
import { fichaDe } from '../lib/lista'
import { SIN_TIPO } from '../lib/tiposTe'
import { detalle, esCasera, opinion, titulo } from '../lib/versiones'
import { Enlace, EXISTENCIAS, Letra, Opciones, Pregunta, suave, Volver } from '../ui/base'
import { TazaBonita } from '../ui/tazas'
import { Icono } from '../ui/iconos'

export function Ficha({ id }: { id: string }) {
  const te = useApp(e => e.tes.find(t => t.id === id)), versiones = useApp(e => e.versiones), tipos = useApp(e => e.tipos), tazaDe = useTazas()
  const vs = useMemo(() => te ? fichaDe(te, versiones).versiones : [], [te, versiones])
  const conFoto = vs.find(v => v.miniatura), grande = useFoto(conFoto)
  const [borrar, setBorrar] = useState(false), [perdido, setPerdido] = useState(false)
  // Recién creado tarda un instante en llegar; si no llega, es que lo han borrado.
  useEffect(() => { if (te) return; const r = setTimeout(() => setPerdido(true), 1500); return () => clearTimeout(r) }, [te])
  if (!te) return perdido ? <div className="mensaje arriba"><h2>Este té ya no está</h2><button type="button" className="texto" onClick={volver}>Volver</button></div> : null
  const tipo = tipos.find(t => t.id === te.tipo) ?? SIN_TIPO
  const linea = [tipo.nombre, te.sabor].filter(Boolean).join('. ')
  return <article className="ficha">
    <header style={{ background: tipo.color, color: tinta(tipo.color) }}>
      <div className="portada" style={{ background: suave(tipo.color) }}>
        {conFoto ? <img src={grande ?? conFoto.miniatura!} alt={`Foto de ${te.nombre}`} /> : <TazaBonita cual={tazaDe(te.id)} color={tipo.color} />}
        <Volver al={volver} />
        {!conFoto && vs[0] && <button type="button" className="icono" aria-label="Añadir una foto" onClick={() => ir({ p: 'form', version: vs[0].id })}><Icono que="camara" /></button>}
      </div>
      <div className="nombre-te"><div><h1>{te.nombre}</h1><p>{linea}</p></div>{conFoto && <TazaBonita cual={tazaDe(te.id)} color={tipo.color} />}</div>
    </header>
    {vs.map(v => <section key={v.id} aria-label={titulo(v)}>
      <div className="quien"><Letra v={v} /><div><h2>{titulo(v)}</h2>{detalle(v) && <span>{detalle(v)}</span>}{v.enlace && <Enlace a={v.enlace}>Abrir el enlace</Enlace>}</div>
        <button type="button" className="icono" aria-label={`Editar ${titulo(v)}`} onClick={() => ir({ p: 'form', version: v.id })}><Icono que="lapiz" t={22} /></button></div>
      {v.ingredientes.length > 0 && <dl>{v.ingredientes.map((i, n) => <div key={n}><dt>{i.nombre}</dt><dd>{i.cantidad}</dd></div>)}</dl>}
      {v.preparacion && <p className="preparacion">{v.preparacion}</p>}
      {v.notas && <blockquote>«{v.notas}»</blockquote>}
      {opinion(v) && <p className="opinion">{opinion(v)}</p>}
      {!esCasera(v) && <Opciones que="¿Queda en casa?" extra="repartidas" roja ops={EXISTENCIAS} valor={v.existencias} poner={e => e && ponerExistencias(v, e)} />}
    </section>)}
    <div className="fila pie"><button type="button" className="texto" onClick={() => ir({ p: 'form', te: te.id })}>Añadir otra versión</button><button type="button" className="texto suave" onClick={() => setBorrar(true)}>Borrar té</button></div>
    {borrar && <Pregunta titulo={`¿Borrar ${te.nombre}?`} texto={vs.length > 1 ? `Se borran también sus ${vs.length} versiones, con sus notas y fotos.` : 'Se borran también sus notas y su foto.'} si="Borrar" alCerrar={() => setBorrar(false)} alAceptar={() => { borrarTe(te.id); volver() }} />}
  </article>
}
