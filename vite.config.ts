import { defineConfig } from "vite-plus";

import uinaf, { env, ignorePatterns } from "./src/index.ts";

const ownIgnores = ["dist/**", "test/fixtures/**", "vendor/**"];

export default defineConfig({
  run: {
    tasks: {
      build: "vp pack",
      check: { command: "vp check", dependsOn: ["build"] },
      test: { command: "vp test run", dependsOn: ["build"] },
      ready: { command: [], dependsOn: ["check", "test"] },
    },
  },

  test: {
    include: ["test/**/*.test.ts"],
    exclude: ["node_modules/**", "dist/**", "test/fixtures/**"],
  },

  pack: {
    entry: {
      index: "src/index.ts",
      effect: "src/effect.ts",
      "vite-plus": "src/vite-plus.ts",
      "effect-vite-plus": "src/effect-vite-plus.ts",
      "anti-slop": "vendor/anti-slop/index.ts",
      "anti-slop-effect": "vendor/anti-slop/effect/index.ts",
    },
    platform: "node",
    format: ["esm"],
    fixedExtension: false,
    dts: false,
    sourcemap: false,
    deps: { onlyBundle: ["@oxlint/plugins"] },
    copy: [
      { from: "types/*.d.ts", to: "dist" },
      { from: "vendor/anti-slop/LICENSE", to: "dist/licenses/anti-slop" },
      {
        from: "vendor/anti-slop/vendor/eslint-stylistic/LICENSE",
        to: "dist/licenses/eslint-stylistic",
      },
      { from: "node_modules/@oxlint/plugins/LICENSE", to: "dist/licenses/oxlint-plugins" },
    ],
  },

  fmt: {
    ignorePatterns: [...ownIgnores, "pnpm-lock.yaml"],
  },

  lint: {
    extends: [uinaf],
    env,
    ignorePatterns: [...ignorePatterns, ...ownIgnores],
  },

  staged: {
    "*": "vp check --fix",
  },
});
