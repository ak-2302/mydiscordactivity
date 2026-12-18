import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { studioPlugin } from './scripts/studio-plugin.ts';

export default defineConfig({
  plugins: [react(), studioPlugin()],
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
});
