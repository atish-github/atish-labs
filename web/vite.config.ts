import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reactRouter()],
  server: {
    // Same origin as in production, so no CORS setup is needed.
    proxy: { "/api": "http://localhost:8080" },
  },
});
