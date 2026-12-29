import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Las letras pequeñas, en su archivo: dentro de la hoja las bajaría todo el mundo, las use o no.
    assetsInlineLimit: (ruta) => (ruta.endsWith('.woff2') ? false : undefined),
  },
});
