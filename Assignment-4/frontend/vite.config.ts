import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development `npm run dev` proxies /api to a backend running on port 8000.
// In Docker the built files are served by nginx, which does the same proxying.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
