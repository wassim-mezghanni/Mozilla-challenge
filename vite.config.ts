import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/hud/main.tsx'),
      name: 'AgentHUD',
      fileName: 'agent-hud',
      formats: ['iife']
    },
    rollupOptions: {
      external: [
        '@modelcontextprotocol/sdk/client/stdio.js',
        'node:process',
        'node:stream',
        'child_process',
        'path',
        'fs'
      ],
      output: {
        extend: true,
        globals: {
          '@modelcontextprotocol/sdk/client/stdio.js': 'null',
          'node:process': 'null',
          'node:stream': 'null',
          'child_process': 'null',
          'path': 'null',
          'fs': 'null'
        }
      }
    }
  },
  define: {
    'process.env.NODE_ENV': '"production"'
  }
});
