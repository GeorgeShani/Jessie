import { defineConfig } from "vitest/config";

// Read .env if there is one, so DATABASE_URL_TEST reaches the database test.
// Variables that are already set win.
try {
  process.loadEnvFile();
} catch {
  // no .env: the database test is skipped
}

export default defineConfig({
  test: {
    environment: "node",
    globals: false,
    include: ["tests/**/*.test.ts", "tests/**/*.spec.ts"],
    clearMocks: true,
    restoreMocks: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.ts"],
      exclude: ["src/index.ts"],
    },
  },
});
