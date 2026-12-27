import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
export default defineConfig({ plugins: [vue()], build: { assetsInlineLimit: 0, /* os browsers das televisões têm alguns anos */ target: ['chrome69', 'safari13', 'firefox78'] } });
