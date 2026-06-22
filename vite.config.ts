import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  base: './',
  root: 'src',
  build: {
    outDir: '../dist-renderer',
    emptyOutDir: true
  },
  server: {
    port: 5173
  }
})
