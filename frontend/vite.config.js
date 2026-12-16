import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Podešavanje alata Vite, koji pokreće frontend pri razvoju i pravi gotov sajt.
// ZAŠTO dodatak "react": Vite tek uz njega razume JSX (HTML unutar JavaScripta)
// i osvežava stranicu odmah po čuvanju fajla, bez gubitka stanja igre.
export default defineConfig({
  plugins: [react()],
});
