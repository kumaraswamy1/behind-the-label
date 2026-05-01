import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    test: {
        globals: true,
        environment: "jsdom",
        setupFiles: "./vitest.setup.ts",
    },
    server: {
        host: true,
        proxy: {
            '/off-api': {
                target: 'https://world.openfoodfacts.org',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/off-api/, '')
            }
        }
    }
} as any);
