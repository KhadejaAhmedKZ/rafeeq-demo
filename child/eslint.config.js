// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    // Let ESLint understand the "@/..." import shortcut from jsconfig.json.
    settings: {
      "import/resolver": {
        typescript: { project: "./jsconfig.json" },
      },
    },
  },
]);
