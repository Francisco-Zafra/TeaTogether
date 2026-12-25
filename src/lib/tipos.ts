export const TIERS = ['S', 'A', 'B', 'C', 'D'] as const
export type Tier = (typeof TIERS)[number]
export type Teina = 'si' | 'poca' | 'no'
export type Origen = 'fisica' | 'online' | 'casera'
export type Repetiria = 'si' | 'no' | 'depende'
export type Leche = 'mejor_con' | 'mejor_sin' | 'da_igual'
export type Existencias = 'queda' | 'queda_poco' | 'no_queda'
export type Formato = 'bolsita' | 'granel'
export type Servir = 'caliente' | 'fria' | 'ambas'
export interface Ingrediente { nombre: string; cantidad: string }

/** Tipo de té. `color` es el de su infusión. */
export interface TipoTe { id: string; nombre: string; color: string }

/** La ficha: lo que es común a todas sus versiones. */
export interface Te {
  id: string
  nombre: string
  /** id de TipoTe */
  tipo: string
  sabor: string
  teina: Teina | null
  creadoEn: number
}

/** Un té de un sitio concreto, o hecho en casa. La opinión y las existencias son suyas, no del té. */
export interface Version {
  id: string
  teId: string
  origen: Origen
  /** Lo que la distingue de otras del mismo té: "con jengibre". Opcional. */
  nombre: string
  tier: Tier | null
  /** Sitio dentro de su fila de la tier list, de menor a mayor. Puede llevar decimales. */
  orden: number
  repetiria: Repetiria | null
  leche: Leche | null
  notas: string
  /** Cuadradita y ligera, para las listas. La grande está en `fotos/{id}`. */
  miniatura: string | null
  creadaEn: number
  // Solo compradas
  marca: string
  tienda: string
  enlace: string | null
  /** En euros. */
  precio: number | null
  formato: Formato | null
  existencias: Existencias | null
  // Solo caseras
  ingredientes: Ingrediente[]
  preparacion: string
  minutos: number | null
  servir: Servir | null
}

/** Lo que se rellena en los formularios. */
export type DatosTe = Omit<Te, 'id' | 'creadoEn'>
export type DatosVersion = Omit<Version, 'id' | 'teId' | 'orden' | 'miniatura' | 'creadaEn'>
