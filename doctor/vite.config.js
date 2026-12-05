import { fileURLToPath, URL } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Clinician and admin dashboard. "@/" points at src/, like in the mobile app.
export default defineConfig({
  plugins: [react()],
  // GitHub Pages demo: served from /rafeeq-demo/doctor/
  base: process.env.DEMO_BASE ?? "/",
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        // Separate long-lived libraries from our code so browsers can cache them.
        // Vite 8 (rolldown) only accepts the function form.
        manualChunks(id) {
          if (/node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/.test(id)) return "react";
          if (/node_modules[\\/](chart\.js|react-chartjs-2|@kurkle)[\\/]/.test(id)) return "charts";
        },
      },
    },
  },
});
