import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteStaticCopy } from 'vite-plugin-static-copy';
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: 'node_modules/@salusoft89/planegcs/dist/planegcs_dist/planegcs.wasm',
          dest: 'wasm'
        }
      ]
    })
  ],
  optimizeDeps: {
    exclude: ["@salusoft89/planegcs"],
  },
})
