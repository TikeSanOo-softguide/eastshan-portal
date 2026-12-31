import { defineConfig } from 'vitest/config';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    test: {
        environment: 'jsdom',
        setupFiles: './resources/js/test/setup.tsx',
        css: false,
        include: [
            'resources/js/Components/admin/ui/**/*.test.tsx',
            'resources/js/lib/**/*.test.js',
        ],
    },
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),
    ],
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules/three')) {
                        return 'public-gallery-three';
                    }

                    if (
                        id.includes('node_modules/recharts') ||
                        id.includes('node_modules/d3-') ||
                        id.includes('node_modules/victory-vendor')
                    ) {
                        return 'admin-charts';
                    }

                    if (
                        id.includes('node_modules/@tiptap') ||
                        id.includes('node_modules/prosemirror')
                    ) {
                        return 'admin-editor';
                    }

                    return undefined;
                },
            },
        },
    },
});
