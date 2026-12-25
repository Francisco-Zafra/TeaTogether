import type { Foto } from './operaciones'

/** Tope de la grande, en caracteres. Un documento de Firestore admite 1 MiB; con esto va sobrado. */
export const MAX_FOTO = 300_000

function pintar(im: ImageBitmap, x: number, y: number, w: number, h: number, a: number, b: number) {
  const c = document.createElement('canvas')
  c.width = a; c.height = b
  const p = c.getContext('2d')!
  p.fillStyle = '#fff'; p.fillRect(0, 0, a, b)
  p.imageSmoothingQuality = 'high'
  p.drawImage(im, x, y, w, h, 0, 0, a, b)
  return c
}

/** Dos copias en JPEG como texto: la grande (lado mayor de 1000 px, para la ficha) y la miniatura cuadrada (200 px, para las listas). */
export async function prepararFoto(f: Blob): Promise<Foto> {
  const im = await createImageBitmap(f, { imageOrientation: 'from-image' })
  try {
    const l = Math.min(im.width, im.height)
    const miniatura = pintar(im, (im.width - l) / 2, (im.height - l) / 2, l, l, 200, 200).toDataURL('image/jpeg', .78)
    for (const lado of [1000, 800, 600]) {
      const e = Math.min(1, lado / Math.max(im.width, im.height))
      const c = pintar(im, 0, 0, im.width, im.height, Math.max(1, Math.round(im.width * e)), Math.max(1, Math.round(im.height * e)))
      for (const calidad of [.82, .7, .55]) {
        const grande = c.toDataURL('image/jpeg', calidad)
        if (grande.length <= MAX_FOTO) return { grande, miniatura }
      }
    }
    throw new Error('La foto pesa demasiado')
  } finally { im.close() }
}
