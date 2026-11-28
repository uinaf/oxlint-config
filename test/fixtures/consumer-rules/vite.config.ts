import { defineConfig } from "vite-plus";

import uinaf, { env, ignorePatterns } from "@uinaf/oxlint-config/vite-plus";

export default defineConfig({
  lint: {
    extends: [uinaf],
    env,
    ignorePatterns: [...ignorePatterns, "vite.config.ts"],
    rules: { "typescript/no-floating-promises": "off" },
  },
});
