import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue({
      // <model-viewer> is a custom element (loaded lazily, see composables/modelViewer.js)
      template: { compilerOptions: { isCustomElement: (tag) => tag === 'model-viewer' } },
    }),
  ],
  test: {
    environment: 'node',
    passWithNoTests: true,
  },
})
