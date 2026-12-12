import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

const strictJsxA11yRules = Object.fromEntries(
  Object.entries(jsxA11y.configs.strict.rules ?? {}).map(([ruleName, config]) => {
    if (Array.isArray(config)) {
      return [ruleName, ["error", ...config.slice(1)]];
    }
    return [ruleName, config === "off" ? "off" : "error"];
  }),
);

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      ...strictJsxA11yRules,
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
  ]),
]);
