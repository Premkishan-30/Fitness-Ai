import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { BRAND } from './src/brand.js'

const brandHtml = {
  name: 'brand-html',
  transformIndexHtml(html) {
    return html
      .replace(/__BRAND_NAME__/g, BRAND.name)
      .replace(/__BRAND_TAGLINE__/g, BRAND.tagline)
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), brandHtml],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          const modulePath = id.replace(/\\/g, '/');
          if (!modulePath.includes('/node_modules/')) return undefined;
          if (/\/(react|react-dom|scheduler)\//.test(modulePath)) return 'vendor-react';
          if (/\/gsap\//.test(modulePath)) return 'vendor-gsap';
          if (/\/(framer-motion|motion-dom|motion-utils)\//.test(modulePath)) return 'vendor-motion';
          return undefined;
        },
      },
    },
  },
})
