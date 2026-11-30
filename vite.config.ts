import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // the subscription page serves its files from /assets at the root, whatever its own prefix
  base: "/",
  test: { environment: "jsdom" },
});
