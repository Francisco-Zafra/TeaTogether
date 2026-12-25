# TeaTogether

PWA para llevar el registro de los tés de casa: cuáles gustan, por qué, dónde se compran y cuáles faltan.
React + Vite y Firebase (Auth y Firestore, plan gratuito). Se publica sola en GitHub Pages al subir a `main`.

## Puesta en marcha (una vez)

1. **Auth** (consola de Firebase): activa solo Google. En *Dominios autorizados* deja `localhost` y `francisco-zafra.github.io`.
2. **Firestore**: crea la base de datos y pega `firestore.rules` en *Reglas*, cambiando `CORREO_FRAN` y `CORREO_ELENA` por los correos reales. Hazlo en la consola, no en el repo.
3. **GitHub**: crea el repo `TeaTogether` y en *Settings → Pages → Source* elige *GitHub Actions*.

## Desarrollo

| Orden | Qué hace |
| --- | --- |
| `npm run demo` | Datos inventados, sin Firebase. `?login`, `?otro` (sin acceso), `?vacio`, `?reiniciar` |
| `npm run dev` | Contra el Firebase de verdad |
| `npm test` | Lógica |
| `npm run test:reglas` | Reglas en el emulador (necesita Java 21 o más) |

## Datos

| Ruta | Qué guarda |
| --- | --- |
| `tes/{id}` | Nombre, tipo, sabor y teína |
| `versiones/{id}` | Cada té de un sitio o hecho en casa: compra o receta, tier, notas, si queda y miniatura |
| `fotos/{idVersion}` | La foto grande, que solo se pide al abrir la ficha |
| `ajustes/compartidos` | Los tipos de té |

## Código

- `pantallas/`: una por fichero. `ui/`: piezas comunes, iconos y estilos.
- `lib/nav.ts`: pantallas sobre el historial, para que el botón Atrás del móvil funcione.

- `lib/almacen.ts`: estado (`useApp`), foto grande (`useFoto`), entrar y salir.
- `lib/acciones.ts`: todo lo que se puede hacer (crear, editar, borrar, mover de tier, comprado, tipos).
- `lib/lista.ts`: pantalla Tés, buscador y filtros.
- `lib/versiones.ts`: tier list, Reponer, avisos de té repetido y validación.
- `lib/texto.ts`: precios y enlaces. `lib/foto.ts`: compresión.
- `lib/respaldo.ts` y `lib/archivo.ts`: importar y exportar tés en un archivo (Ajustes). Al importar, lo repetido se salta.
- `recursos/iconos.py`: dibuja el logo y genera los iconos.
