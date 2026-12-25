import { createRoot } from 'react-dom/client'
import '@fontsource-variable/newsreader/opsz.css'
import '@fontsource-variable/newsreader/opsz-italic.css'
import '@fontsource/zen-kaku-gothic-new/latin-400.css'
import '@fontsource/zen-kaku-gothic-new/latin-500.css'
import './ui/app.css'
import { arrancar } from './lib/almacen'
import { App } from './App'

arrancar()
createRoot(document.getElementById('root')!).render(<App />)
