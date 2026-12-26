/** La colección de tazas. Se dibujan con texto fijo; el color de la infusión llega por la variable CSS --te. */
import { useId, type CSSProperties } from 'react'
import type { Existencias } from '../lib/tipos'

// Lienzo de 64 x 56. Cada taza: forma, loza, filo y adorno recortado al cuerpo.
interface Forma { c: string; b: [x: number, y: number, rx: number, ry: number]; a?: string; p?: number; pie?: string }
const FORMAS: Record<string, Forma> = {
 clasica:{c:'M7 15C7 34 15 45 28 45S49 34 49 15Z',b:[28,15,21,5.500],a:'M48 20C58 17 61 25 56 31C53 35 48 36 44 36',p:1},
 recta:{c:'M9 13V44Q9 49 14 49H42Q47 49 47 44V13Z',b:[28,13,19,5],a:'M47 20H52Q58 20 58 26V32Q58 39 51 39H47'},
 barril:{c:'M12 13C5 22 5 40 14 49H42C51 40 51 22 44 13Z',b:[28,13,16,4.500],a:'M48 21C59 18 60 38 47 39'},
 cuenco:{c:'M4 18C5 36 15 45 32 45S59 36 60 18Z',b:[32,18,28,6.500],pie:'M23 44H41L43 50H21Z'},
 vaso:{c:'M14 9L17 47Q17.500 50 21 50H43Q46.500 50 47 47L50 9Z',b:[32,9,18,5]},
 facetada:{c:'M8 14L13 41L20 47H36L43 41L48 14Z',b:[28,14,20,5],a:'M46 20L56 21L55 32L44 36'},
}
const flor = (x: number, y: number, c: string, k = '#f2c14e', r = 2.6)=>[0,72,144,216,288].map(g=>`<circle cx="${(x+r*1.150*Math.sin(g*Math.PI/180)).toFixed(1)}" cy="${(y-r*1.150*Math.cos(g*Math.PI/180)).toFixed(1)}" r="${r*.72}" fill="${c}"/>`).join('')+`<circle cx="${x}" cy="${y}" r="${r*.55}" fill="${k}"/>`
const hoja = (x: number, y: number, g: number, c: string, l = 9)=>`<path transform="translate(${x} ${y}) rotate(${g})" d="M0 0Q${l*.4} ${-l*.36} ${l} 0Q${l*.4} ${l*.36} 0 0Z" fill="${c}"/>`
type Diseño = [nombre: string, forma: string, loza?: string, filo?: string, adorno?: () => string, detras?: string]
const DISEÑOS: Diseño[] = [
 ['Flores',  'clasica','#fbf8f0','#e8b9b4',()=>`<path d="M9 34Q18 27 28 33T48 28" fill="none" stroke="#7f9a5a" stroke-width="1.300"/>`+hoja(16,30,-50,'#7f9a5a',6)+hoja(36,31,40,'#7f9a5a',6)+flor(20,31,'#e07a86','#f2c14e',3.200)+flor(31,35,'#d85f73','#f2c14e',3)+flor(41,28,'#e79aa2','#f2c14e',3)],
 ['Azul y blanca','clasica','#f7f9fb','#2f5597',()=>`<path d="M6 23H50M6 41H50" stroke="#2f5597" stroke-width="1.600"/><path d="M10 36Q22 24 44 29" fill="none" stroke="#2f5597" stroke-width="1.400"/>`+[[17,30,-70],[23,28,-60],[30,27,-50],[21,31,60],[28,29,60],[35,29,50]].map(([x,y,g])=>hoja(x,y,g,'#2f5597',6.500)).join('')],
 ['Borde dorado','clasica','#2f5d50','#d9b25a',()=>`<path d="M5 21H51" stroke="#d9b25a" stroke-width="1.500"/>`+[12,20,28,36,44].map(x=>`<path d="M${x} 24l2.600 4-2.600 4-2.600-4z" fill="#d9b25a"/>`).join('')],
 ['Rayas','recta','#fbf6ea','#d9694a',()=>[22,30,38,46].map(y=>`<path d="M5 ${y}H51" stroke="#d9694a" stroke-width="3.600"/>`).join('')],
 ['Lunares','recta','#e9a7a0','#fff6ec',()=>[[14,24],[24,24],[34,24],[44,24],[19,32],[29,32],[39,32],[14,40],[24,40],[34,40],[44,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.300" fill="#fff6ec"/>`).join('')],
 ['De camping','recta','#f8f8f4','#2c4a7c',()=>[[14,26],[24,42],[38,24],[42,37],[18,36],[31,31]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.100" fill="#8d99ad"/>`).join('')],
 ['Vichy','recta','#f7faf5','#6f9e8c',()=>[12,24,36].map(x=>`<rect x="${x-1}" y="8" width="6" height="44" fill="#6f9e8c" opacity=".5"/>`).join('')+[21,33,45].map(y=>`<rect x="5" y="${y}" width="46" height="6" fill="#6f9e8c" opacity=".5"/>`).join('')],
 ['Corazón','barril','#fdf7f2','#c8434a',()=>`<path d="M28 42C17 34 19 25 24 25q3 0 4 3.500Q29 25 32 25C37 25 39 34 28 42Z" fill="#c8434a"/>`],
 ['Gato','barril','#f3a65a','#7a4522',()=>`<path d="M22 19v5M28 19v6M34 19v5" stroke="#c97a30" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="31" r="2" fill="#3a2417"/><circle cx="36" cy="31" r="2" fill="#3a2417"/><path d="M26.300 34.500h3.400L28 36.500zM28 36.500q-1 3-4 2M28 36.500q1 3 4 2" fill="#3a2417" stroke="#3a2417" stroke-width="1" stroke-linecap="round" fill-rule="evenodd"/><path d="M15 35l-6-1M15 38l-6 1M41 35l6-1M41 38l6 1" stroke="#7a4522" stroke-width="1" stroke-linecap="round"/>`,`<path d="M11 17L11 4L21 10ZM45 17L45 4L35 10Z" fill="#f3a65a"/><path d="M13 13V7.500L18 10.500ZM43 13V7.500L38 10.500Z" fill="#f6c9bd"/>`],
 ['Esmalte','barril','#c9a27c','#2f6f7e',()=>`<path d="M4 8H52V26Q49 34 46 27Q44 22 41 28Q39 38 35 30Q32 24 29 29Q27 42 23 32Q21 25 17 28Q14 36 11 29Q8 24 4 28Z" fill="#2f6f7e"/><path d="M17 18q-3 5-3 9" stroke="#7fb3ba" stroke-width="1.600" fill="none" stroke-linecap="round"/>`],
 ['Kintsugi','cuenco','#3b4148','#d8ad4c',()=>`<path d="M14 18L20 27L15 34L22 45M20 27L33 30L38 24L44 30L58 28M33 30L36 45" fill="none" stroke="#d8ad4c" stroke-width="1.500" stroke-linejoin="round"/>`],
 ['Gres','cuenco','#d9cdb8','#8a7357',()=>`<path d="M0 36Q32 31 64 37V56H0Z" fill="#8a7357"/>`+[[14,26],[22,31],[30,27],[39,31],[47,26],[52,30],[26,24.500],[43,25]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".9" fill="#6b5840"/>`).join('')],
 ['Olas','vaso','#f4f6f5','#2d5b8c',()=>{let s='';for(let f=0;f<5;f++)for(let i=0;i<5;i++){const x=8+i*12+(f%2)*6,y=26+f*6.500;s+=`<g fill="#f4f6f5" stroke="#2d5b8c" stroke-width="1.200"><circle cx="${x}" cy="${y}" r="6"/><circle cx="${x}" cy="${y}" r="3.200"/></g>`}return s}],
 ['Bambú','vaso','#eef0dc','#5f7f45',()=>`<path d="M24 52L27 20M39 52L36 24" stroke="#5f7f45" stroke-width="1.700"/><path d="M23.500 38h3M37 40h3" stroke="#eef0dc" stroke-width="1.200"/>`+[[27,24,-35],[27,26,195],[26,34,20],[36,29,-30],[36,31,205],[37.500,38,15]].map(([x,y,g])=>hoja(x,y,g,'#5f7f45',9)).join('')],
 ['Vaso turco','turco'],['Cristal','cristal'],
 ['Noche','clasica','#26355a','#f1d88a',()=>`<path d="M31 24a7 7 0 1 0 5 11.500A8 8 0 0 1 31 24Z" fill="#f1d88a"/>`+[[14,24],[21,37],[43,24],[40,38],[19,29]].map(([x,y])=>`<path d="M${x} ${y-2.600}l.7 1.900 1.900.7-1.900.7-.7 1.900-.7-1.900-1.900-.7 1.900-.7z" fill="#f1d88a"/>`).join('')],
 ['Limones','recta','#eaf1ee','#e9c53c',()=>[[17,26,-25],[38,24,20],[27,37,10],[43,40,-30]].map(([x,y,g])=>`<g transform="translate(${x} ${y}) rotate(${g})"><path d="M-7 0Q-4.500-4.500 0-4.500T6-1L7.500 0L6 1Q4.500 4.500 0 4.500T-7 0Z" fill="#e9c53c"/></g>`+hoja(x-4,y-4,-70,'#5f8a4a',5.500)).join('')],
 ['Facetada','facetada','#c96f4a','#a9532f',()=>`<path d="M8 14L13 41L20 47L18 15Z" fill="#a9532f" opacity=".55"/><path d="M18 15L20 47H28V16Z" fill="#fff" opacity=".13"/><path d="M48 14L43 41L36 47L38 15Z" fill="#7f3a1f" opacity=".5"/>`],
 ['Fresa','barril','#d8414b','#fbe9a8',()=>[[15,26],[24,25],[33,25],[42,26],[19,34],[28,33],[37,34],[23,42],[33,42]].map(([x,y])=>`<path d="M${x} ${y-1.800}q1.500 2.200 0 3.600q-1.500-1.400 0-3.600z" fill="#fbe9a8"/>`).join('')+`<path d="M4 8H52V17L46 22L42 17L36 23L32 17L28 24L23 17L19 23L14 17L10 21L4 17Z" fill="#5f9a4c"/>`],
]

function dibujar([n, f, loza = '', filo = '', ad = () => '', det = '']: Diseño): string {
  const id='ID',t=''
 const superf = (x: number, y: number, rx: number, ry: number) =>`<ellipse cx="${x}" cy="${y+.9}" rx="${rx-2.600}" ry="${ry-1.500}" class="te"/><path class="brillo" d="M${x-rx*.5} ${y+ry*.35}q${rx*.3} ${ry*.35} ${rx*.7} ${ry*.2}" stroke="#fff" stroke-width="1.100" stroke-linecap="round" fill="none" opacity=".55"/>`
 if(f=='turco')return t+`<ellipse cx="32" cy="50" rx="21" ry="4.500" fill="#c8434a"/><ellipse cx="32" cy="49" rx="21" ry="4.300" fill="#fbf8f0"/><ellipse cx="32" cy="49" rx="16" ry="2.900" fill="none" stroke="#c8434a" stroke-width="1.100"/><path d="M20 6C20 18 27 21 25.500 29C24 36 21 38 23 45Q24 48 32 48T41 45C43 38 40 36 38.500 29C37 21 44 18 44 6Z" fill="#eef3f1" stroke="#b9c9c6" stroke-width="1"/><path d="M21.300 13C22.500 20 27.800 22 26.600 29.500C25.400 36 22.500 38.500 24.200 44Q25 46.500 32 46.500T39.800 44C41.500 38.500 38.600 36 37.400 29.500C36.200 22 41.500 20 42.700 13Z" class="te"/><ellipse class="brillo" cx="32" cy="13" rx="10.700" ry="2.200" fill="#fff" opacity=".28"/><path d="M20.300 8.500q11.700 4 23.400 0" stroke="#d8ad4c" stroke-width="1.500" fill="none"/><path d="M25 17q3 5 3.500 9M27 37q-1 3 0 6" stroke="#fff" stroke-width="1.500" fill="none" stroke-linecap="round" opacity=".6"/><ellipse cx="32" cy="6" rx="12" ry="2.400" fill="none" stroke="#b9c9c6" stroke-width="1"/>`
 if(f=='cristal')return t+`<path d="M47 18C59 16 59 36 45 36" fill="none" stroke="#c3d3d1" stroke-width="3"/><path d="M8 9C8 36 11 50 28 50S48 36 48 9Z" fill="#e9f0ee" stroke="#b7c9c6" stroke-width="1"/><path d="M12.500 18C13 34 16 44 28 44S43 34 43.500 18Z" class="te"/><ellipse cx="28" cy="18" rx="15.500" ry="3.400" class="te brillo"/><ellipse class="brillo" cx="28" cy="18" rx="15.500" ry="3.400" fill="#fff" opacity=".3"/><path d="M17 24q.5 9 4 14" stroke="#fff" stroke-width="1.800" stroke-linecap="round" fill="none" opacity=".6"/><ellipse cx="28" cy="9" rx="20" ry="4.500" fill="#f6faf9" fill-opacity=".6" stroke="#b7c9c6" stroke-width="1"/>`
 const F=FORMAS[f],[x,y,rx,ry]=F.b
 const asa=F.a?`<path d="${F.a}" fill="none" stroke="#24211c" stroke-opacity=".2" stroke-width="5.600" stroke-linecap="round"/><path d="${F.a}" fill="none" stroke="${['Flores','Azul y blanca','De camping','Borde dorado'].includes(n)?filo:loza}" stroke-width="4.200" stroke-linecap="round"/>`:''
 return t+`<clipPath id="${id}"><path d="${F.c}"/></clipPath>`+(F.p?`<ellipse cx="28" cy="47.500" rx="25" ry="5" fill="${filo}"/><ellipse cx="28" cy="46.300" rx="25" ry="4.800" fill="${loza}"/><ellipse cx="28" cy="46.300" rx="25" ry="4.800" fill="none" stroke="#24211c" stroke-opacity=".14" stroke-width=".9"/>`:'')
 +(F.pie?`<path d="${F.pie}" fill="${n=='Gres'?'#8a7357':'#2b3036'}"/>`:'')+asa+det+`<path d="${F.c}" fill="${loza}"/><g clip-path="url(#${id})">${ad()}<path d="${f=='cuenco'?'M46 10H64V56H30Q50 44 46 10Z':'M38 8H64V56H24Q42 44 38 8Z'}" fill="#24211c" opacity=".08"/></g><path d="${F.c}" fill="none" stroke="#24211c" stroke-opacity=".2" stroke-width=".9"/>`
 +`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${['Flores','Azul y blanca','De camping','Borde dorado','Kintsugi'].includes(n)?filo:loza}" stroke="#24211c" stroke-opacity=".22" stroke-width=".9"/><ellipse cx="${x}" cy="${y+.2}" rx="${rx-1.500}" ry="${ry-.9}" fill="${['Kintsugi','Noche','Borde dorado'].includes(n)?'#f3ecdc':'#fffdf7'}"/>`+superf(x,y,rx,ry)+''}
const DIBUJOS = DISEÑOS.map(dibujar)

/** El dibujo se adapta al ancho que le dé el CSS. */
export function TazaBonita({ cual, color, queda = 'queda' }: { cual: number; color: string; queda?: Existencias }) {
  const id = 'taza' + useId().replace(/[^\w-]/g, '')
  return <svg className={`bonita ${queda}`} aria-hidden="true" viewBox="0 0 64 56" style={{ '--te': color } as CSSProperties} dangerouslySetInnerHTML={{ __html: DIBUJOS[cual % DIBUJOS.length].replaceAll('ID', id) }} />
}
