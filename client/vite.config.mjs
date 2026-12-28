import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'build', sourcemap: false },
  server: { proxy: Object.fromEntries(['/api', '/login', '/register', '/googleLogin', '/validuser', '/logout'].map(path => [path, 'http://127.0.0.1:6005'])) },
  test: { environment: 'jsdom', globals: true, setupFiles: './src/setupTests.jsx' },
});
