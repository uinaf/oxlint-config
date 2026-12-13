![oxlint-config — shared Oxlint rules for TypeScript projects.](https://uinaf.dev/og/banner/oxlint-config.png)

# uinaf/oxlint-config

Shared Oxlint configuration for uinaf TypeScript projects using Vite+ or standalone Oxlint.

## Install

```bash
pnpm add -D @uinaf/oxlint-config
```

Oxlint reads `env`, `ignorePatterns` and `options` only from the root
config, so spread the exported values next to `extends`.

### Vite+

```ts
import uinaf, { env, ignorePatterns } from "@uinaf/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: { extends: [uinaf], env, ignorePatterns },
});
```

Vite+ 1.8 takes `options` (type-aware linting) through `extends`. To report
TypeScript errors too, import `options` from `@uinaf/oxlint-config/vite-plus`
and add `options: { ...options, typeCheck: true }`.

### Oxlint

Install `oxlint` and `tsrs`, the type-aware backend, then write
`oxlint.config.ts`:

```ts
import uinaf, { env, ignorePatterns, options } from "@uinaf/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({ extends: [uinaf], env, ignorePatterns, options });
```

### Effect

Import `@uinaf/oxlint-config/effect` or `@uinaf/oxlint-config/effect/vite-plus`
instead. It is the same config plus the Effect rules, without
`array-callback-return`, `unicorn/prefer-top-level-await` and
`react/rules-of-hooks`, which misread Effect's `map`, `catch` and `use`.

## Rules

This config extends
[`@cloudflare/oxlint-config`](https://github.com/cloudflare/oxlint-config)
and adds:

- `uinaf/no-comments` from
  [`@uinaf/oxlint-plugin-no-comments`](https://github.com/uinaf/oxlint-plugin-no-comments).
- Six [anti-slop](https://github.com/dmmulroy/anti-slop) rules nkzw lacks:
  `no-module-mocking`, `no-runtime-typeof`, `no-shape-in-symbol-names`,
  `no-unknown-parameters`, `require-readable-spacing`,
  `require-safety-comment-for-type-assertion`.
- `no-empty` with `allowEmptyCatch`, so an empty `catch {}` passes.
- `vp lint --fix` never changes runtime behavior. These rules are off
  because their fix does: `unicorn/prefer-at`, `unicorn/prefer-dom-node-append`,
  `unicorn/prefer-single-call`, `unicorn/no-useless-spread`,
  `unicorn/text-encoding-identifier-case` and
  `import/consistent-type-specifier-style`. `object-shorthand` checks
  properties only. `no-unused-vars` offers removing an unused import as a
  suggestion, because the import may run side effects.
- In the `/vite-plus` entries, `vite-plus/prefer-vite-plus-imports`.
- In the `/effect` entries, the five `anti-slop-effect/*` rules.

## Adopt

1. Extend the config with newly failing rules turned off, in one passing
   commit.
2. Turn each rule back on in its own commit, with its fixes.

Root `rules` lose to the base's file-scoped `overrides`. If a rule stays on
after you turn it off at the root, turn it off in an `overrides` entry:

```ts
overrides: [{ files: ["**/*"], rules: { "typescript/only-throw-error": "off" } }],
```

## License

[MIT](LICENSE). The bundled anti-slop rules keep their MIT notices in
`dist/licenses/`.
