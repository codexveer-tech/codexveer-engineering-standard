import js from "@eslint/js";
import importPlugin from "eslint-plugin-import";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

const features = ["auth", "dashboard"];
const shared = ["components", "hooks", "lib", "types", "utils"].map((d) => `./src/${d}`);

export default tseslint.config(
  {
    ignores: [
      "dist",
      "coverage",
      "playwright-report",
      "test-results",
      "src/routeTree.gen.ts",
    ],
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      import: importPlugin,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    settings: { "import/resolver": { typescript: true } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "import/no-cycle": "error",
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            // Features must not import other features.
            // `except` is resolved relative to `from`, so `./${f}` is correct.
            ...features.map((f) => ({
              target: `./src/features/${f}`,
              from: "./src/features",
              except: [`./${f}`],
            })),
            // Features must not import app or routes.
            { target: "./src/features", from: ["./src/app", "./src/routes"] },
            // Shared must not import features, app, or routes.
            {
              target: shared,
              from: ["./src/features", "./src/app", "./src/routes"],
            },
          ],
        },
      ],
    },
  },
  {
    files: ["e2e/**/*.{ts,tsx}"],
    extends: [...tseslint.configs.recommended],
    languageOptions: { globals: globals.node },
  },
);
