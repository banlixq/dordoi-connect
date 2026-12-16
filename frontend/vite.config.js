import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // При npm run dev запросы /api уходят на бэкенд (npm start в корне проекта)
  server: { proxy: { '/api': 'http://127.0.0.1:4173' } },
});
