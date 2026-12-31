import { defineConfig } from "vitest/config";

export default defineConfig({
  // The native parts run in jsdom through react-native-web; Reaper runs the same code on React Native itself.
  resolve: { alias: { "react-native": "react-native-web" } },
  test: {
    server: { deps: { inline: ["react-native-web"] } },
    environment: "jsdom",
    setupFiles: ["./src/__tests__/setup.ts"],
    include: ["src/__tests__/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/__tests__/**"],
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
});
