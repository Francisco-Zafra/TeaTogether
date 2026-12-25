/** Guardar y abrir el archivo de respaldo en este dispositivo. */
import { nube } from './nube'
import { leer } from './almacen'
import { prepararFoto } from './foto'
import { rutaFoto, type Foto } from './operaciones'
import { exportar, opsImportar, planear, type Archivo, type Entrada } from './respaldo'

const fotoDe = (id: string) => new Promise<string | null>(hecho => {
  let cortar = () => {}
  const fin = (d: string | null) => { hecho(d); queueMicrotask(() => cortar()) }
  cortar = nube.doc(rutaFoto(id), d => fin((d?.datos as string | undefined) ?? null), () => fin(null))
})

export async function descargarCopia() {
  const { tes, versiones, tipos } = leer(), fotos = new Map<string, string>()
  await Promise.all(versiones.filter(v => v.miniatura).map(async v => { const f = await fotoDe(v.id); if (f) fotos.set(v.id, f) }))
  const url = URL.createObjectURL(new Blob([JSON.stringify(exportar(tes, versiones, tipos, fotos), null, 1)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url; a.download = `teatogether-${new Date().toLocaleDateString('sv')}.json`
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export const planDe = (a: Archivo) => planear(a, leer().tes, leer().versiones)
/** Las fotos que no se puedan leer se saltan; el té entra igual. */
export async function importar(a: Archivo, plan: Entrada[]) {
  const fotos = new Map<object, Foto>()
  for (const { que, version } of plan) if (que !== 'repetida' && version.foto) {
    try { fotos.set(version, await prepararFoto(await (await fetch(version.foto)).blob())) } catch (e) { console.warn('Foto ilegible', e) }
  }
  const { tipos, versiones } = leer()
  // Sin esperar a cada uno: sin conexión, la respuesta del servidor no llega hasta que vuelve.
  return Promise.all(opsImportar(plan, a, tipos, versiones, fotos, () => crypto.randomUUID(), Date.now()).map(ops => nube.escribir(ops)))
}
