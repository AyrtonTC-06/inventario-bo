import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En desarrollo, /api se redirige al API Gateway (Spring Cloud Gateway, puerto 8080).
// Así el navegador ve un solo origen (localhost:5173) y no hay problemas de CORS.
export default defineConfig({
  plugins: [react()],
  // face-api (IA) pesa ~1,3 MB pero se carga aparte, solo al abrir la cámara.
  build: { chunkSizeWarningLimit: 1500 },
  server: {
    proxy: { "/api": "http://localhost:8080" },
  },
});
