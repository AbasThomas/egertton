import { defineConfig } from 'vite';
// Relative base: the build works from a domain root, a sub-folder or a preview host.
export default defineConfig({ base: './', build: { target: 'es2022', assetsInlineLimit: 0 } });
