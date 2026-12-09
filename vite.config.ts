import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // The main chunk is mostly React + MUI (~640 kB, ~205 kB gzipped); decoders are split out.
  build: { target: "es2022", chunkSizeWarningLimit: 800 },
});
