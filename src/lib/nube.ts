/** Lo que la app necesita de la nube. Hay dos: Firebase y la de demostración (solo en desarrollo, `npm run demo`). */
export interface Cuenta { uid: string; nombre: string; correo: string; foto: string | null }
export type Datos = Record<string, unknown>
export type FilaNube = Datos & { id: string }
export type Op =
  | { op: 'poner'; ruta: string; datos: object }
  /** Falla si el documento ya no existe: no resucita lo que el otro ha borrado. */
  | { op: 'actualizar'; ruta: string; datos: object }
  | { op: 'borrar'; ruta: string }
export interface Nube {
  alCambiarCuenta(cb: (c: Cuenta | null) => void): void
  entrar(): Promise<void>
  salir(): Promise<void>
  doc(ruta: string, cb: (d: Datos | null) => void, error?: (codigo: string) => void): () => void
  col(ruta: string, cb: (filas: FilaNube[]) => void, error?: (codigo: string) => void): () => void
  /** Todo o nada. Sin conexión se ve al momento y se envía al volver; la promesa espera al servidor. */
  escribir(ops: Op[]): Promise<void>
}

export const DEMO = import.meta.env.MODE === 'demo'
export const nube: Nube = DEMO
  ? (await import('../demo/nubeDemo')).nubeDemo
  : (await import('./nubeFirebase')).nubeFirebase
