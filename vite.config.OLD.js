import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  // Multi-page app: index.html + auth.html
  build: {
    rollupOptions: {
      input: {
        main: './index.html',
        auth: './auth.html'
      }
    }
  },
  server: {
    port: 5173,
    open: '/auth.html'
  }
});
