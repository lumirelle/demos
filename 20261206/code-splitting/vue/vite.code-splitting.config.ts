import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5273,
  },
  preview: {
    port: 4273,
  },
  build: {
    outDir: 'dist/code-splitting',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              // Framework code used by every page.
              name: 'vue',
              test: /node_modules[\\/](?:@vue[\\/]|vue(?:-router)?[\\/])/,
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
