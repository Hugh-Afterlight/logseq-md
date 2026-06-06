import { defineConfig } from "vitest/config";

export default defineConfig({
  build: {
    emptyOutDir: true,
    lib: {
      entry: "src/main.ts",
      formats: ["iife"],
      name: "LogseqMD",
      fileName: () => "main.js"
    }
  },
  test: {
    environment: "node"
  }
});
