import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// dev: igralište (index.html); build: biblioteka (dist/index.js, dist/react.js) + klipovi iz public/ u dist/klipovi
export default defineConfig({
  plugins: [react()],
  build: {
    lib: { entry: { index: 'src/index.ts', react: 'src/react.tsx' }, formats: ['es'] },
    rollupOptions: { external: ['react', 'react/jsx-runtime'] },
  },
})
