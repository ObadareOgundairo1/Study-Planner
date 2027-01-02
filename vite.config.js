import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  root: 'app',
  envDir: '..',
  base: './',
  plugins: [vue()],
  build: { outDir: '../dist', emptyOutDir: true }
})
