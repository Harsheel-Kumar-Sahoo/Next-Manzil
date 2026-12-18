// Job: Vite setup with the PWA plugin. Exports the config.
// base "./" lets the built app work from any folder on a static host.
// The service worker precaches the app shell, fonts, quiz and all data JSON,
// so everything works offline after the first load.
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon.ico', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'],
      manifest: {
        name: 'Next Manzil',
        short_name: 'Next Manzil',
        description: 'Your next chapter starts here',
        theme_color: '#1B2A49',
        background_color: '#FAF7F0',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,json,webmanifest}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
});