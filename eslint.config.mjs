import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([
    ".agent-output/**",
    "coverage/build/**",
    "dist/**",
    "playwright-report/**",
    "test-results/**",
    "src/generated/**",
    "src/routeTree.gen.ts",
    ".tanstack/**",
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  { rules: { "@typescript-eslint/no-unused-vars": "error" } },
]);
