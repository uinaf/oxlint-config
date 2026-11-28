import type { OxlintConfig } from "oxlint";

import base from "./index.ts";

export { env, ignorePatterns, options } from "./index.ts";

const config: OxlintConfig = {
  ...base,
  jsPlugins: [
    ...(base.jsPlugins ?? []),
    { name: "anti-slop-effect", specifier: import.meta.resolve("../dist/anti-slop-effect.js") },
  ],
  rules: {
    ...base.rules,
    "array-callback-return": "off",
    "react/rules-of-hooks": "off",
    "unicorn/prefer-top-level-await": "off",
    "anti-slop-effect/no-manual-effect-error-tag": "error",
    "anti-slop-effect/no-manual-tag-comparison": "error",
    "anti-slop-effect/no-manual-tagged-construction": "error",
    "anti-slop-effect/no-service-constructor-imports": "error",
    "anti-slop-effect/prefer-effect-match": "error",
  },
};

export default config;
