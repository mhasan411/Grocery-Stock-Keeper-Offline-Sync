import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: "./",
  plugins: [react(), VitePWA({
    registerType: "autoUpdate",
    includeAssets: ["favicon.svg"],
    manifest: {
      name: "Grocery Stock Keeper",
      short_name: "StockKeeper",
      description: "অফলাইন গ্রোসারি স্টক ম্যানেজমেন্ট",
      theme_color: "#0f766e",
      background_color: "#f9fafb",
      display: "standalone",
      start_url: ".",
      scope: ".",
      icons: [
        { src: "favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }
      ]
    }
  }), cloudflare()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  server: { host: true, port: 5173 }
});