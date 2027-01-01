![oxlint-config — shared Oxlint rules for TypeScript projects.](https://uinaf.dev/og/banner/oxlint-config.png)

# uinaf/oxlint-config

Shared Oxlint configuration for uinaf TypeScript projects using Vite+ or standalone Oxlint.

## Install

Use Vite+ 1.9.0 or later, or standalone Oxlint 1.95.0 or later.
Older versions can drop `Error.cause` when renaming a catch binding.

```bash
pnpm add -D @uinaf/oxlint-config
```

Oxlint reads `env` and `ignorePatterns` only from the root config, so set the
exported values next to `extends`.

`options` arrive through `extends`: type-aware rules, TypeScript errors and
unused disable directives all fail the lint run. A root `options` block
overrides single fields and inherits the rest. To check types elsewhere, set
`options: { typeCheck: false }`.

### Vite+

```ts
import uinaf, { env, ignorePatterns } from "@uinaf/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: { extends: [uinaf], env, ignorePatterns },
});
```

### Oxlint

Install `oxlint` and `tsrs`, the type-aware backend (the version this repository
tests is pinned in [package.json](package.json)), then write `oxlint.config.ts`:

```ts
import uinaf, { env, ignorePatterns } from "@uinaf/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({ extends: [uinaf], env, ignorePatterns });
```

Run `pnpm exec oxlint` from the project root. A `// TODO: refactor` comment
in a linted TypeScript file should trigger a `uinaf(no-comments)` error.

### Effect

Import `@uinaf/oxlint-config/effect` or `@uinaf/oxlint-config/effect/vite-plus`
instead. It is the same config plus the Effect rules, without
`array-callback-return`, `react/rules-of-hooks` and `unicorn/catch-error-name`.
These entries allow `Effect.catch((cause) => …)` and leave catch bindings alone.

## Upgrade from v3

Five rules are off by default:

- `anti-slop/no-runtime-typeof`
- `anti-slop/no-unknown-parameters`
- `anti-slop/require-safety-comment-for-type-assertion`
- `quality/no-unsafe-dictionary-type`
- `quality/no-unknown-returns`

Set any of them to `"error"` in your root `rules` to turn it back on.
Because unused disable directives fail the run, delete `oxlint-disable`
comments for these rules. Local `"off"` lines for them can go.

`SAFETY:` comments still pass `uinaf/no-comments`, so keep them where
`anti-slop/require-safety-comment-for-type-assertion` requires them.

## Rules

This config extends
[`@cloudflare/oxlint-config`](https://github.com/cloudflare/oxlint-config)
and adds:

- `uinaf/no-comments` from
  [`@uinaf/oxlint-plugin-no-comments`](https://github.com/uinaf/oxlint-plugin-no-comments).
- The [anti-slop](https://github.com/dmmulroy/anti-slop) plugin with
  `no-module-mocking`, `no-shape-in-symbol-names` and
  `require-readable-spacing` on by default.
- `anti-slop/no-runtime-typeof`, `anti-slop/no-unknown-parameters`,
  `anti-slop/require-safety-comment-for-type-assertion`,
  `quality/no-unsafe-dictionary-type` and `quality/no-unknown-returns` off by
  default. Set a rule to `"error"` in your root `rules` to enable it.
- `no-empty` with `allowEmptyCatch`, so an empty `catch {}` passes.
- The base and `/vite-plus` entries require `error` for catch bindings.
  When upgrading from v1, run `vp lint --fix` or `oxlint --fix` after upgrading
  your linter. The fix expands `{ cause }` to `{ cause: error }`.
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
