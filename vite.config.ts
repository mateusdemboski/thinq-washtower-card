import { readFileSync } from "node:fs";
import { defineConfig } from "vitest/config";

const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };

export default defineConfig({
  define: { __VERSION__: JSON.stringify(version) },
  build: {
    target: "es2022",
    lib: {
      entry: "src/thinq-washtower-card.ts",
      formats: ["es"],
      // HACS requires the bundle to be named after the repository.
      fileName: () => "thinq-washtower-card.js",
    },
  },
  test: { environment: "happy-dom", include: ["test/**/*.test.ts"] },
});
