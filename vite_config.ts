import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        proxy: {
          '/tst-api': {
            target: 'https://api.tramsangtao.com',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/tst-api/, ''),
          },
          // Replicate API — tránh CORS khi chạy local
          // (Trên Vercel dùng vercel.json rewrites thay thế proxy này)
          '/replicate-api': {
            target: 'https://api.replicate.com',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/replicate-api/, ''),
          },
        },
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY':             JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY':      JSON.stringify(env.GEMINI_API_KEY),
        'process.env.TRAMSANGTAO_API_KEY': JSON.stringify(env.TRAMSANGTAO_API_KEY),
        // ← THÊM MỚI: Replicate API key từ .env
        'process.env.REPLICATE_API_KEY':   JSON.stringify(env.REPLICATE_API_KEY),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        },
      },
    };
});
