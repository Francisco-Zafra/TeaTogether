import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const base = '/TeaTogether/'

export default defineConfig({
  base,
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'TeaTogether', short_name: 'TeaTogether', lang: 'es',
        description: 'Los tés de casa: cuáles gustan, por qué y cuáles faltan.',
        id: base, start_url: base, scope: base,
        display: 'standalone', orientation: 'portrait',
        // Colores e iconos: pendientes del diseño.
        theme_color: '#ffffff', background_color: '#ffffff', icons: [],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,woff2,png,svg}'], navigateFallback: base + 'index.html' },
    }),
  ],
})
