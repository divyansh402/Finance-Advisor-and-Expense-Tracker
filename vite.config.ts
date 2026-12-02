import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Allow access from mobile devices on the same network
    port: 5173,
    open: true,
  },
  build: {
    // Optimize for mobile
    target: ['es2015', 'chrome58', 'firefox57', 'safari11'],
    cssTarget: 'chrome58',
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          mui: ['@mui/material', '@mui/icons-material'],
          firebase: ['firebase/app', 'firebase/auth', 'firebase/database'],
        },
      },
    },
  },
  // PWA optimizations
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
  },
})
