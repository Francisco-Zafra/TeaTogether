import { useEffect, useId, useRef, type ReactNode } from 'react'
import type { Existencias, TipoTe, Version } from '../lib/tipos'
import { Icono } from './iconos'
import { TazaBonita } from './tazas'

export const EXISTENCIAS: [Existencias, string][] = [['queda', 'Queda'], ['queda_poco', 'Queda poco'], ['no_queda', 'No queda']]
export const nombreExistencias = (e: Existencias) => EXISTENCIAS.find(x => x[0] === e)![1]

/** La foto o, si no hay, su taza sobre un fondo suave de su color. El tamaño lo pone quien lo usa. */
export function Cuadro({ foto, tipo, taza }: { foto: string | null; tipo: TipoTe; taza: number }) {
  return <span className="cuadro" style={{ background: suave(tipo.color) }}>{foto ? <img src={foto} alt="" draggable={false} /> : <TazaBonita cual={taza} color={tipo.color} />}</span>
}
export const suave = (color: string) => `color-mix(in srgb, ${color} 24%, var(--papel))`

const NIVEL: Record<Existencias, string> = { queda: '86%', queda_poco: '46%', no_queda: '0%' }
/** Taza de perfil: llena, a medias o vacía. */
export function Nivel({ queda, color }: { queda: Existencias; color: string }) {
  return <span className="nivel" aria-hidden="true"><i className="asa" /><i className="cuerpo"><i style={{ height: NIVEL[queda], background: color }} /></i><i className="plato" /></span>
}

export const Letra = ({ v }: { v: Version | undefined }) => v?.tier
  ? <span className={`letra t${v.tier}`} aria-label={`Tier ${v.tier}`}>{v.tier}</span>
  : <span className="sin-letra">Sin probar</span>

/** Opciones en línea, la elegida subrayada. Con `soltar`, pulsar la elegida la quita. */
export function Opciones<T extends string>({ que, ops, valor, poner, soltar, roja, extra = '' }: {
  que: string; ops: readonly (readonly [T, ReactNode])[]; valor: T | null | readonly T[]; poner: (v: T | null) => void; soltar?: boolean; roja?: boolean; extra?: string
}) {
  const on = (v: T) => Array.isArray(valor) ? valor.includes(v) : valor === v
  return <div role="group" aria-label={que} className={`opciones ${extra}`}>{ops.map(([v, t]) =>
    <button key={v} type="button" aria-pressed={on(v)} className={roja && v !== ops[0][0] ? 'roja' : ''} onClick={() => poner(soltar && on(v) && !Array.isArray(valor) ? null : v)}><span>{t}</span></button>)}
  </div>
}

export function Campo({ titulo, error, children }: { titulo: string; error?: string | null; children: (id: string, malo: string | undefined) => ReactNode }) {
  const id = useId()
  return <div className="campo"><label htmlFor={id}>{titulo}</label>{children(id, error ? id + 'e' : undefined)}{error && <p className="error" id={id + 'e'}>{error}</p>}</div>
}

export function Enlace({ a, children }: { a: string; children: ReactNode }) {
  return <a href={a} target="_blank" rel="noopener noreferrer">{children}</a>
}

/** Pregunta antes de algo que no se puede deshacer. */
export function Pregunta({ titulo, texto, si, alAceptar, alCerrar }: { titulo: string; texto?: string; si: string; alAceptar: () => void; alCerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} className="pregunta" onClose={alCerrar} onClick={e => { if (e.target === ref.current) ref.current.close() }}>
    <div><h2>{titulo}</h2>{texto && <p>{texto}</p>}
      <div className="fila"><button type="button" className="texto" autoFocus onClick={() => ref.current?.close()}>Cancelar</button><button type="button" className="boton peligro" onClick={alAceptar}>{si}</button></div>
    </div>
  </dialog>
}

export const Volver = ({ al }: { al: () => void }) => <button type="button" className="icono" aria-label="Volver" onClick={al}><Icono que="atras" /></button>
