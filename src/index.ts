import { isDeepStrictEqual } from "node:util";

import cloudflare from "@cloudflare/oxlint-config";
import type { OxlintConfig } from "oxlint";

type Rules = NonNullable<OxlintConfig["rules"]>;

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

const rules: Rules = {
  ...cloudflare.rules,
  "import/consistent-type-specifier-style": "off",
  "no-empty": ["error", { allowEmptyCatch: true }],
  "no-unused-vars": [
    "error",
    {
      args: "none",
      fix: { imports: "suggestion", variables: "off" },
      varsIgnorePattern: "^_",
    },
  ],
  "object-shorthand": ["error", "properties"],
  "unicorn/no-useless-spread": "off",
  "unicorn/prefer-at": "off",
  "unicorn/prefer-dom-node-append": "off",
  "unicorn/prefer-single-call": "off",
  "unicorn/text-encoding-identifier-case": "off",
  "unicorn/catch-error-name": "off",
  "uinaf/no-comments": "error",
  "anti-slop/no-module-mocking": "error",
  "anti-slop/no-runtime-typeof": "error",
  "anti-slop/no-shape-in-symbol-names": "error",
  "anti-slop/no-unknown-parameters": "error",
  "anti-slop/require-readable-spacing": "error",
  "anti-slop/require-safety-comment-for-type-assertion": "error",
};

const canonicalRuleName = (name: string) => name.replace(/^@typescript-eslint\//u, "typescript/");

const rootSettings = new Map(
  Object.entries(rules).map(([name, setting]) => [canonicalRuleName(name), setting]),
);

const withoutRootRestatements = (overrideRules: Rules): Rules =>
  Object.fromEntries(
    Object.entries(overrideRules).filter(
      ([name, setting]) => !isDeepStrictEqual(rootSettings.get(canonicalRuleName(name)), setting),
    ),
  );

const testFiles = [
  "**/*.{test,spec,integration,e2e}.{js,jsx,ts,tsx,mjs,mts,cjs,cts}",
  "**/__tests__/**",
  "**/e2e/**",
];

const overrides: NonNullable<OxlintConfig["overrides"]> = [
  ...(cloudflare.overrides ?? []).map((override) => ({
    ...override,
    rules: withoutRootRestatements(override.rules ?? {}),
  })),
  { files: testFiles, rules: { "no-empty-pattern": "off", "react/rules-of-hooks": "off" } },
];

const config: OxlintConfig = {
  ...cloudflare,
  categories: { ...cloudflare.categories, correctness: "error" },
  ignorePatterns,
  jsPlugins: [
    ...(cloudflare.jsPlugins ?? []),
    { name: "uinaf", specifier: import.meta.resolve("@uinaf/oxlint-plugin-no-comments") },
    { name: "anti-slop", specifier: import.meta.resolve("../dist/anti-slop.js") },
  ],
  overrides,
  rules,
};

export default config;
