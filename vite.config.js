import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const page = (p) => fileURLToPath(new URL(p, import.meta.url));

// Dos páginas: el portafolio (/) y los enlaces para redes (/links/), que no carga React.
export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: { main: page("./index.html"), links: page("./links/index.html") } } },
});
