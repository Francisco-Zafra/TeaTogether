import type { ReactNode } from 'react'

const TRAZOS = {
  mas: <path d="M12 4v16M4 12h16" />,
  atras: <path d="M14.5 5l-7 7 7 7" />,
  buscar: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></>,
  // Engranaje de ocho dientes, para que no se confunda con los filtros
  ajustes: <><circle cx="12" cy="12" r="3.1" /><path d="M10.4 3h3.2l.5 2.5 1.9.8 2.1-1.4 2.2 2.2-1.4 2.1.8 1.9 2.4.5v3.1l-2.4.5-.8 1.9 1.4 2.1-2.2 2.2-2.1-1.4-1.9.8-.5 2.4h-3.200l-.5-2.400-1.900-.8-2.100 1.400-2.200-2.200 1.400-2.100-.8-1.900L1.900 14.700v-3.100l2.400-.5.8-1.900-1.400-2.100 2.200-2.200L8 6.300l1.900-.8z" /></>,
  lapiz: <path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19zM14 6.500l3.500 3.500" />,
  camara: <><path d="M3.500 8h4L9 5.500h6L16.500 8h4v11h-17z" /><circle cx="12" cy="13" r="3.500" /></>,
  quitar: <path d="M5 5l14 14M19 5L5 19" />,
  hecho: <path d="M4 12.500L9.500 18 20.500 6" />,
  abajo: <path d="M6 9.500l6 6 6-6" />,
}
export function Icono({ que, t = 24 }: { que: keyof typeof TRAZOS; t?: number }) {
  return <svg aria-hidden="true" width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={t < 20 ? 2 : 1.4} strokeLinejoin="round">{TRAZOS[que]}</svg>
}

/** Los de la barra: al estar activos se llenan de té. */
const BARRA: Record<'tes' | 'tier' | 'reponer', [relleno: string, trazo: ReactNode]> = {
  tes: ['M5.200 13h11.600c-.3 3.600-2.300 6-4.800 6h-2c-2.500 0-4.500-2.400-4.800-6z',
    <><path d="M4.500 10h13v2.500c0 4-2.500 7-5.500 7h-2c-3 0-5.500-3-5.500-7zM17.500 11.300h1.200a2.400 2.400 0 0 1 0 4.800h-2M3.500 22h15" /><path className="vapor" d="M9 3c-1.300 1.300 1.300 2.500 0 4M13 3c-1.300 1.300 1.300 2.500 0 4" /></>],
  tier: ['M5 4.500h5v6H5zM14 14.500h5v6h-5z',
    <path d="M2.500 10.500h19M2.500 20.500h19M5 10.500v-6h5v6M13 6.500h6V8a2.500 2.500 0 0 1-2.500 2.500h-1A2.500 2.500 0 0 1 13 8zM14 20.500v-6h5v6M5 16.500h6V18a2.500 2.500 0 0 1-2.500 2.500h-1A2.500 2.500 0 0 1 5 18z" />],
  reponer: ['M12 18.500c-3.300-1-4.300-4-3-7 3.200.8 5 3.700 3 7z',
    <path d="M4.500 8.500h15l1 12.500h-17zM8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500M12 18.500c-3.300-1-4.300-4-3-7 3.200.8 5 3.700 3 7zM12 18.500c.2-1.800 1.200-3.200 3-4" />],
}
export function IconoBarra({ que }: { que: keyof typeof BARRA }) {
  const [relleno, trazo] = BARRA[que]
  return <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path className="relleno" d={relleno} stroke="none" />{trazo}
  </svg>
}
