import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Reading localStorage/sessionStorage once after mount is the SSR-safe pattern for this app
      // (no server state). See PROGRESS.md "Decisions".
      "react-hooks/set-state-in-effect": "off",
      // False positives: flags Date.now() inside event handlers defined in the component body.
      "react-hooks/purity": "warn",
      // Plain apostrophes in prose are fine.
      "react/no-unescaped-entities": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "playwright-report/**", "test-results/**", ".tmp/**"]),
]);

export default eslintConfig;
