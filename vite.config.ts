import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');

  return {
    plugins: [react(), tailwindcss()],

    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },

    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },

    server: {
      host: '0.0.0.0', // Required for Cloudflare Tunnel
      port: 5173,

      // Allow external access
      strictPort: true,

      // HMR fix for Cloudflare Tunnel
      hmr:
        process.env.DISABLE_HMR === 'true'
          ? false
          : {
              protocol: 'wss',
              clientPort: 443,
            },

      allowedHosts: true,
    },
  };
});