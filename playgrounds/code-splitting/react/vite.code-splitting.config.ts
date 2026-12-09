import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5274,
  },
  preview: {
    port: 4274,
  },
  build: {
    outDir: 'dist/code-splitting',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              // Framework code used by every page.
              name: 'react',
              test: /node_modules[\\/](?:react|react-dom|react-router|scheduler|use-sync-external-store)[\\/]/,
              priority: 40,
            },
            {
              // Chart library shared by both views.
              name: 'echarts',
              test: /node_modules[\\/](?:echarts|zrender)[\\/]/,
              minShareCount: 2,
              priority: 30,
            },
            {
              // Other vendor code, only when shared by at least two chunks.
              name: 'vendor',
              test: /node_modules[\\/]/,
              minShareCount: 2,
              priority: 10,
            },
            {
              // Application code shared by multiple chunks.
              name: 'source',
              minShareCount: 2,
              priority: 5,
            },
          ],
        },
      },
    },
  },
})
