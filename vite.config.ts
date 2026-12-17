// Job: Vite setup. Imports the React plugin; exports the config.
// base "./" lets the built app work from any folder on a static host.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
});