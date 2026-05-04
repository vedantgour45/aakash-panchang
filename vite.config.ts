import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three')) return 'three-core';
            if (id.includes('@react-three')) return 'r3f';
            if (id.includes('postprocessing')) return 'postprocessing';
            if (id.includes('gsap')) return 'gsap';
            if (id.includes('framer-motion')) return 'motion';
            if (id.includes('@tanstack/react-query')) return 'query';
            if (id.includes('astronomia')) return 'astronomy';
          }
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
})
