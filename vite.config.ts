import { defineConfig } from "vite-plus";

import uinaf, { env, ignorePatterns, options } from "./src/index.ts";

const stableShell = {
  env: ["CI", "NODE_ENV"],
  untrackedEnv: ["INIT_CWD", "SHLVL"],
};

const graphInputs = [
  ".node-version",
  "package.json",
  "pnpm-lock.yaml",
  "tsconfig.json",
  "vite.config.ts",
];

const ownIgnores = ["dist/**", "test/fixtures/**", "vendor/**"];

export default defineConfig({
  run: {
    tasks: {
      format: {
        cache: {
          ...stableShell,
          input: [...graphInputs, ".github/**", "src/**", "test/**", "types/**", "*.md", "*.json"],
        },
        command: "vp fmt --check",
      },
      lint: {
        cache: { ...stableShell, input: [...graphInputs, "dist/**", "src/**", "test/**/*.ts"] },
        command: "vp lint",
        dependsOn: ["pack"],
      },
      pack: {
        cache: {
          ...stableShell,
          input: [...graphInputs, "src/**", "types/**", "vendor/**"],
          output: ["dist/**"],
        },
        command: "vp pack",
      },
      test: {
        cache: {
          ...stableShell,
          input: [...graphInputs, "dist/**", "src/**", "test/**"],
          output: [],
        },
        command: "vp test run",
        dependsOn: ["pack"],
      },
      ready: {
        cache: false,
        command: 'node -e ""',
        dependsOn: ["format", "lint", "test"],
      },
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
    options: { ...options, typeCheck: true },
  },

  staged: {
    "*": "vp check --fix",
  },
});
