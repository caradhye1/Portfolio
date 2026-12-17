import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The built page loses index.html's blocking="render" on the app script (Vite rewrites that tag). Put it back, so
// the first paint waits for the app and coming back from a hosted case study can move its image into the card.
const keepRenderBlocking = {
  name: 'keep-render-blocking',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '<script type="module" crossorigin src="$1" blocking="render"></script>'),
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), keepRenderBlocking],
  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
