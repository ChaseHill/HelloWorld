import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Relative base so the built app works from any folder on any static host.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Daily Math',
        short_name: 'Daily Math',
        description: 'A daily math and memory workout built on OpenStax textbooks.',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '.',
        background_color: '#f6f7f9',
        theme_color: '#1c6b5f',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg}', 'content/index.json', 'content/challenges.json'],
        runtimeCaching: [
          { urlPattern: /\/content\/s\/.*\.json$/, handler: 'StaleWhileRevalidate', options: { cacheName: 'sections', expiration: { maxEntries: 400 } } },
          { urlPattern: /^https:\/\/raw\.githubusercontent\.com\/openstax\//, handler: 'CacheFirst', options: { cacheName: 'openstax-media', expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 90 }, cacheableResponse: { statuses: [0, 200] } } },
        ],
      },
    }),
  ],
});
