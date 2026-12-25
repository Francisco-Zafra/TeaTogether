import { useState } from 'react'
import type { TipoTe } from '../lib/tipos'
import type { Filtros } from '../lib/lista'
import { EXISTENCIAS, Opciones, TEINA } from '../ui/base'
import { Icono } from '../ui/iconos'

type Cual = 'tipos' | 'leche' | 'existencias' | 'teina' | 'origen'
const NOMBRE: Record<Cual, string> = { tipos: 'Tipo', leche: 'Leche', existencias: 'Queda', teina: 'Teína', origen: 'Origen' }

export function BarraFiltros({ cuales, f, poner, tipos }: { cuales: Cual[]; f: Filtros; poner: (f: Filtros) => void; tipos: TipoTe[] }) {
  const [abierto, setAbierto] = useState<Cual | null>(null)
  const ops: Record<Cual, readonly (readonly [string, string])[]> = {
    tipos: tipos.map(t => [t.id, t.nombre] as const), leche: [['con', 'Con leche'], ['sin', 'Sin leche']], existencias: EXISTENCIAS, teina: TEINA, origen: [['comprado', 'Comprado'], ['casero', 'Casero']],
  }
  const puestos = (c: Cual) => { const v = f[c]; return Array.isArray(v) ? v as string[] : v ? [v] : [] }
  const cambiar = (c: Cual, v: string | null) => {
    const a = f[c]
    poner({ ...f, [c]: !Array.isArray(a) ? v : !v ? [] : (a as string[]).includes(v) ? a.filter(x => x !== v) : [...a, v] })
  }
  return <>
    <div className="filtros">{cuales.map(c => {
      const p = puestos(c), t = p.length === 1 ? ops[c].find(o => o[0] === p[0])?.[1] ?? NOMBRE[c] : p.length ? `${NOMBRE[c]} (${p.length})` : NOMBRE[c]
      return <button key={c} type="button" aria-expanded={abierto === c} className={p.length ? 'puesto' : ''} onClick={() => setAbierto(abierto === c ? null : c)}>{t}<Icono que="abajo" t={13} /></button>
    })}</div>
    {abierto && <Opciones que={NOMBRE[abierto]} extra="panel" ops={ops[abierto]} soltar valor={Array.isArray(f[abierto]) ? puestos(abierto) : puestos(abierto)[0] ?? null} poner={v => cambiar(abierto, v)} />}
  </>
}
