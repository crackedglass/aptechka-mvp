import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  publicDir: "pwa",
  build: {
    rollupOptions: {
      input: { index: "index.html", sw: "src/app/pwa/service-worker.js" },
      output: {
        entryFileNames: (chunk) =>
          chunk.name === "sw" ? "sw.js" : "assets/[name]-[hash].js",
      },
    },
  },
  preview: {
    proxy: { "/api/": "http://127.0.0.1:8080" },
  },
});
