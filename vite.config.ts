import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  // The main chunk is mostly React + MUI (~640 kB, ~205 kB gzipped); decoders are split out.
  build: { target: "es2022", chunkSizeWarningLimit: 800 },
});
