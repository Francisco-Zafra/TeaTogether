"""Logo e iconos de TeaTogether: una taza vista desde arriba con dos hojas de té, una por cada uno.
Uso: python recursos/iconos.py (necesita playwright con chromium)."""
from pathlib import Path
from playwright.sync_api import sync_playwright

SALIDA = Path(__file__).parent.parent / 'public' / 'iconos'
FONDO, TE, OSCURA, CLARA = '#596b3d', '#d49a45', '#46572e', '#6e8445'

def hoja(lado, color):
    return (f'<g transform="scale({lado * 1.12} 1.12)"><path d="M0 0C-9-1.500-17.500-7-18.500-16C-19.200-21.500-17-26-14.500-28.500C-6-25.500.8-15 0 0Z" fill="{color}"/>'
            f'<path d="M-1-2.500C-4-11-8.500-18-13.300-23.500" fill="none" stroke="{TE}" stroke-width="1.300" stroke-linecap="round"/></g>')

def logo(escala, fondo=FONDO):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="{fondo}"/>'
            f'<g transform="translate({50 - escala * 1.400} {50 + escala * 1.400}) scale({escala}) translate(-50 -50)">'
            '<g transform="rotate(-42 50 50)"><rect x="82" y="44" width="18" height="12" rx="5" fill="#fbfaf4"/><rect x="87.500" y="49" width="7.500" height="2" rx="1" fill="#d9d2bf"/></g>'
            f'<circle cx="50" cy="50" r="38" fill="#fbfaf4"/><circle cx="50" cy="50" r="33.500" fill="#e3dccb"/><circle cx="50" cy="50.600" r="32" fill="{TE}"/>'
            '<path d="M18.500 50.500A31.500 31.500 0 0 1 72.300 28.200A42 42 0 0 0 18.500 50.500z" fill="#24211c" opacity=".12"/>'
            f'<g transform="translate(50 68)">{hoja(1, OSCURA)}{hoja(-1, CLARA)}</g></g></svg>')

SALIDA.mkdir(parents=True, exist_ok=True)
(SALIDA / 'logo.svg').write_text(logo(.93), encoding='utf-8')
with sync_playwright() as p:
    pagina = p.chromium.launch().new_page()
    # Los "maskable" llevan más margen porque Android los recorta a su forma.
    for nombre, lado, escala in [('icono-192', 192, .93), ('icono-512', 512, .93), ('maskable-192', 192, .74), ('maskable-512', 512, .74), ('apple-touch-icon', 180, .9), ('favicon', 64, 1.02)]:
        pagina.set_viewport_size({'width': lado, 'height': lado})
        pagina.set_content(f'<style>body{{margin:0}}svg{{display:block}}</style>{logo(escala)}')
        pagina.screenshot(path=SALIDA / f'{nombre}.png')
