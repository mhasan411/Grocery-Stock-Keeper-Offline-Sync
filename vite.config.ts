import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "node:path";

// GitHub Pages serves at /<repo>/, so set base accordingly when building for production.
const repoBase = "/Grocery-Stock-Keeper-Offline-Sync/";

export default defineConfig(({ command }) => ({
  base: command === "build" ? repoBase : "/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "Grocery Stock Keeper",
        short_name: "StockKeeper",
        description: "Offline-first grocery inventory with multi-device LAN sync",
        theme_color: "#0f766e",
        background_color: "#0b1020",
        display: "standalone",
        start_url: ".",
        scope: ".",
        icons: [
          {
            src: "icon-192.svg",
            sizes: "192x192",
            type: "image/svg+xml",
            purpose: "any maskable"
          },
          {
            src: "icon-512.svg",
            sizes: "512x512",
            type: "image/svg+xml",
            purpose: "any maskable"
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src")
    }
  },
  server: {
    host: true,
    port: 5173
  }
}));
