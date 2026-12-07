import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    // `server-only` throws outside the react-server condition; stub it for unit tests.
    alias: { "server-only": new URL("./tests/unit/server-only-stub.ts", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1") },
  },
});
