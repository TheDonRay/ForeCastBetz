import js from "@eslint/js";
import globals from "globals";
import importX from "eslint-plugin-import-x";
import prettier from "eslint-config-prettier";

export default [
  js.configs.recommended,
  {
    plugins: { "import-x": importX },
    languageOptions: { globals: globals.node },
    rules: {
      "no-console": "error",
      "no-unused-vars": ["error", { argsIgnorePattern: "^next$" }],
      "import-x/extensions": ["error", "ignorePackages"],
    },
  },
  prettier,
];