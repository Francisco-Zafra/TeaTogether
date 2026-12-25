/** Blanco o tinta: el que mejor se lea encima de ese color. */
export function tinta(hex: string): string {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
  const l = .2126 * r + .7152 * g + .0722 * b
  return 1.05 / (l + .05) > (l + .05) / .065 ? '#ffffff' : '#24211c'
}
