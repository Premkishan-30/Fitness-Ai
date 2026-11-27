import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          const modulePath = id.replace(/\\/g, '/');
          if (!modulePath.includes('/node_modules/')) return undefined;
          if (/\/(react|react-dom|scheduler)\//.test(modulePath)) return 'vendor-react';
          if (/\/gsap\//.test(modulePath)) return 'vendor-gsap';
          if (/\/(framer-motion|motion-dom|motion-utils)\//.test(modulePath)) return 'vendor-motion';
          if (/\/(three|@react-three|maath|troika|@dimforge|camera-controls)\//.test(modulePath)) return 'vendor-three';
          return undefined;
        },
      },
    },
  },
})
