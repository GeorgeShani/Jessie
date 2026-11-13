import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The shared theme and effects live one folder up (presentations/shared).
export default defineConfig({
  plugins: [react()],
  server: { fs: { allow: [".."] } },
});
