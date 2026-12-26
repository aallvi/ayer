import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// `--mode android` arma los archivos que van dentro de la app.
export default defineConfig(({ mode }) => ({
  base: mode === 'android' ? '/' : '/ayer/', // GitHub Pages sirve la app en /ayer/
  build: { outDir: mode === 'android' ? 'dist-android' : 'dist' },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: mode === 'android',
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
      manifest: {
        name: 'Ayer',
        short_name: 'Ayer',
        description: 'Escribe qué hiciste cada día, ponle nota y no lo olvides.',
        lang: 'es',
        start_url: '/ayer/',
        display: 'standalone',
        background_color: '#eef1f8',
        theme_color: '#14183d',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
}))
