import { createRoot } from 'react-dom/client'
import { arrancar } from './lib/almacen'
import { App } from './App'

arrancar()
createRoot(document.getElementById('root')!).render(<App />)
