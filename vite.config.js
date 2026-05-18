import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "node:path";
export default defineConfig(function (_a) {
    var command = _a.command;
    return ({
        base: command === "build" ? "/Grocery-Stock-Keeper-Offline-Sync/" : "/",
        plugins: [
            react(),
            VitePWA({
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
                        { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
                        { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
                    ]
                }
            })
        ],
        resolve: { alias: { "@": path.resolve(__dirname, "src") } },
        server: { host: true, port: 5173 }
    });
});
