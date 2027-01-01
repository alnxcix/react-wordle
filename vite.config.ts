import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "/react-wordle/",
  build: {
    outDir: "build",
    // The first versions with native light-dark(). Vite's fallback for older ones breaks ThemeToggle.
    cssTarget: ["chrome123", "firefox120", "safari17.5"],
  },
  plugins: [react()],
  test: { environment: "happy-dom", globals: true },
});
