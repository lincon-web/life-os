
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: "autoUpdate",

      includeAssets: [
        "life-os-icon.svg",
        "icon-192.png",
        "icon-512.png",
        "og-image.png",
      ],

      workbox: {
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,webmanifest,woff2}",
        ],
        cleanupOutdatedCaches: true,
        navigateFallback: "/index.html",
      },
    }),
  ],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
