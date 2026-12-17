import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: `http://127.0.0.1:${process.env.RESUMEMD_API_PORT || "18765"}`,
        changeOrigin: true,
      },
    },
  },
});
