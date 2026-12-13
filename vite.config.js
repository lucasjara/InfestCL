import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import tailwindcss from '@tailwindcss/vite';
import compression from 'vite-plugin-compression';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/app.js',
                'resources/js/album/index.js',
                'resources/js/album/show.js',
                'resources/js/album/cardToCollection.js',
                'resources/js/roulette/index.js',
                'resources/js/cards/index.js',
            ],
            refresh: true,
            fonts: [
                bunny('Instrument Sans', {
                    weights: [400, 500, 600],
                }),
            ],
        }),
        tailwindcss(),
        compression({ algorithm: 'brotliCompress', ext: '.br', threshold: 1024 }),
        compression({ algorithm: 'gzip', ext: '.gz', threshold: 1024 }),
    ],
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules')) {
                        if (id.includes('lucide')) return 'lucide';
                        if (id.includes('sweetalert2')) return 'sweetalert';
                        if (id.includes('qrcode')) return 'qrcode';
                        return 'vendor';
                    }
                },
            },
        },
    },
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
