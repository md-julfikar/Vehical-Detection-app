import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // Import React plugin

export default defineConfig({
  base: '/static/',              // Django will serve from /static/
  plugins: [react()],            // Enable JSX transform and React support
  build: {
    outDir: 'static/dist',       // Matches Django's STATICFILES_DIRS
    assetsDir: 'assets',         // Output assets to static/dist/assets
    emptyOutDir: true,
    sourcemap: true              // Enable source maps for debugging
  },
  server: {
    proxy: {
      // Proxy API requests to Django backend
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      // Proxy WebSocket connections
      '/ws': {
        target: 'ws://localhost:8000',
        ws: true
      }
    }
  }
})
