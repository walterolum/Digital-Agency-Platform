import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    optimizeDeps: {
        include: ['@digital-agency/shared'],
    },
    ssr: {
        noExternal: ['@digital-agency/shared'],
    },
    server: {
        port: 5173,
        proxy: {
            '/api': {
                target: process.env.VITE_API_URL || 'http://localhost:4000',
                changeOrigin: true,
            },
            '/uploads': {
                target: process.env.VITE_API_URL || 'http://localhost:4000',
                changeOrigin: true,
            },
        },
    },
    build: {
        outDir: 'dist',
        sourcemap: false,
        rollupOptions: {
            output: {
                manualChunks: function (id) {
                    if (id.includes('node_modules')) {
                        if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
                            return 'vendor';
                        }
                        if (id.includes('@dnd-kit') || id.includes('framer-motion') || id.includes('lucide-react')) {
                            return 'ui';
                        }
                        return 'vendor';
                    }
                },
            },
        },
    },
});
