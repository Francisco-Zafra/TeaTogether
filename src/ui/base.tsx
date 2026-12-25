import { useEffect, useId, useRef, type ReactNode } from 'react'
import type { Existencias, Teina, TipoTe, Version } from '../lib/tipos'
import { Icono } from './iconos'

export const EXISTENCIAS: [Existencias, string][] = [['queda', 'Queda'], ['queda_poco', 'Queda poco'], ['no_queda', 'No queda']]
export const nombreExistencias = (e: Existencias) => EXISTENCIAS.find(x => x[0] === e)![1]
export const TEINA: [Teina, string][] = [['si', 'Con teína'], ['poca', 'Poca teína'], ['no', 'Sin teína']]

/** Taza vista desde arriba, con la infusión de su color. */
export function Taza({ color }: { color: string }) {
  return <svg className="taza" aria-hidden="true" viewBox="9 9 82 82">
    <circle cx="53" cy="54" r="38.500" fill="#24211c" opacity=".13" />
    <g transform="rotate(-42 50 50)">
      <rect x="82" y="46.500" width="17" height="11" rx="4" fill="#24211c" opacity=".13" /><rect x="80" y="45" width="18" height="10" rx="4" fill="#fbfaf4" /><rect x="88" y="49.300" width="7" height="1.600" rx=".8" fill="#ddd7c7" />
    </g>
    <circle cx="50" cy="50" r="38" fill="#fbfaf4" /><circle cx="50" cy="50" r="35" fill="#ddd7c7" /><circle cx="51" cy="51.200" r="33.800" fill="#efebdf" />
    <circle className="te" cx="50" cy="50.500" r="31.500" fill={color} />
    <circle cx="50" cy="50.500" r="30.500" fill="none" stroke="#24211c" strokeWidth="2" opacity=".1" /><circle cx="50.500" cy="51" r="26.500" fill="#24211c" opacity=".09" />
    <path d="M18.500 50.500A31.500 31.500 0 0 1 72.300 28.200A42 42 0 0 0 18.500 50.500z" fill="#24211c" opacity=".16" />
    <path d="M74.200 57A25 25 0 0 1 61.700 72.600M57.300 74.400A25 25 0 0 1 53.500 75.300" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".5" />
  </svg>
}
/** La foto o, si no hay, la taza de su color. El tamaño lo pone quien lo usa. */
export function Cuadro({ foto, tipo }: { foto: string | null; tipo: TipoTe }) {
  return <span className="cuadro" style={{ background: tipo.color }}>{foto ? <img src={foto} alt="" draggable={false} /> : <Taza color={tipo.color} />}</span>
}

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

/** Pregunta antes de seguir. Sin `alAceptar` solo informa. */
export function Pregunta({ titulo, texto, si, suave, children, alAceptar, alCerrar }: { titulo: string; texto?: string; si: string; suave?: boolean; children?: ReactNode; alAceptar?: () => void; alCerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} className="pregunta" onClose={alCerrar} onClick={e => { if (e.target === ref.current) ref.current.close() }}>
    <div><h2>{titulo}</h2>{texto && <p>{texto}</p>}{children}
      <div className="fila"><button type="button" className="texto" autoFocus onClick={() => ref.current?.close()}>{alAceptar ? 'Cancelar' : 'Cerrar'}</button>{alAceptar && <button type="button" className={`boton ${suave ? '' : 'peligro'}`} onClick={alAceptar}>{si}</button>}</div>
    </div>
  </dialog>
}

export const Volver = ({ al }: { al: () => void }) => <button type="button" className="icono" aria-label="Volver" onClick={al}><Icono que="atras" /></button>
