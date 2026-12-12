import globals from "globals";
import { baseEslintConfig } from "@repo/eslint-config/base";
import { reactNativeA11yConfig } from "@repo/eslint-config/react-native-a11y";

export default [
  ...baseEslintConfig,
  {
    files: ["**/*.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: {
        ...globals.node,
      },
    },
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    files: ["src/**/*.ts", "src/**/*.tsx"],
    ...reactNativeA11yConfig,
  },
];
