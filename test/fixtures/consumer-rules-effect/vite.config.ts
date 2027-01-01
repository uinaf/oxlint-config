import { defineConfig } from "vite-plus";

import uinaf, { env, ignorePatterns } from "@uinaf/oxlint-config/effect/vite-plus";

export default defineConfig({
  lint: {
    extends: [uinaf],
    env,
    ignorePatterns: [...ignorePatterns, "vite.config.ts"],
    rules: {
      "anti-slop/no-runtime-typeof": "error",
      "anti-slop/no-unknown-parameters": "error",
      "anti-slop/require-safety-comment-for-type-assertion": "error",
      "quality/no-unsafe-dictionary-type": "error",
      "quality/no-unknown-returns": "error",
      "typescript/no-floating-promises": "off",
    },
  },
});
