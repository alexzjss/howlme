import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  base: "./",
  plugins: [
    svelte(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        maximumFileSizeToCacheInBytes: 5000000,
        globPatterns: ["**/*.{js,css,html,png,woff2}"],
      },
      manifest: {
        lang: "pt-BR",
        name: "howlme",
        short_name: "howlme",
        display: "standalone",
        background_color: "#ffedc3",
        theme_color: "#ffedc3",
        icons: [192, 512].map((size) => ({
          src: "icon" + size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
        })),
      },
    }),
  ],
});
