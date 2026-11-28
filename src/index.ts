import cloudflare from "@cloudflare/oxlint-config";
import type { OxlintConfig } from "oxlint";

export const env = cloudflare.env;

export const ignorePatterns = [
  ...cloudflare.ignorePatterns,
  ".agent/**",
  ".agents/**",
  ".claude/**",
  ".codex/**",
  ".continue/**",
  ".cursor/**",
  ".gemini/**",
  ".opencode/**",
  ".pi/**",
  ".roo/**",
  ".windsurf/**",
  ".worktrees/**",
];

export const options = cloudflare.options ?? {};

const config: OxlintConfig = {
  ...cloudflare,
  ignorePatterns,
  jsPlugins: [
    ...(cloudflare.jsPlugins ?? []),
    { name: "uinaf", specifier: import.meta.resolve("@uinaf/oxlint-plugin-no-comments") },
    { name: "anti-slop", specifier: import.meta.resolve("../dist/anti-slop.js") },
  ],
  rules: {
    ...cloudflare.rules,
    "no-empty": ["error", { allowEmptyCatch: true }],
    "uinaf/no-comments": "error",
    "anti-slop/no-module-mocking": "error",
    "anti-slop/no-runtime-typeof": "error",
    "anti-slop/no-shape-in-symbol-names": "error",
    "anti-slop/no-unknown-parameters": "error",
    "anti-slop/require-readable-spacing": "error",
    "anti-slop/require-safety-comment-for-type-assertion": "error",
  },
};

export default config;
