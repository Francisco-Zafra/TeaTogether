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
        theme_color: '#f8f7f2', background_color: '#f8f7f2',
        icons: [
          { src: 'iconos/icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'iconos/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'iconos/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'iconos/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,jpg}', 'assets/*-latin-*.woff2'], navigateFallback: base + 'index.html' },
    }),
  ],
})
