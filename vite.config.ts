import { defineConfig } from 'vite';
import { PHASER_VENDOR_CHUNK_NAME } from './src/game/ui/AcceptanceUILayout';

export default defineConfig({
  server: { port: 5173 },
  preview: { port: 4173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('/node_modules/phaser/')) return PHASER_VENDOR_CHUNK_NAME;
        }
      }
    }
  }
});
