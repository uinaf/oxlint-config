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

Install `oxlint` and `tsrs`, the type-aware backend (see the [tested versions](https://github.com/uinaf/oxlint-config/blob/main/package.json)).
Create `oxlint.config.ts`:

```ts
import uinaf, { env, ignorePatterns } from "@uinaf/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({ extends: [uinaf], env, ignorePatterns });
```

Run `pnpm exec oxlint` from the project root. A `// TODO: refactor` comment
in a linted TypeScript file should trigger a `uinaf(no-comments)` error.

### Effect

Import `@uinaf/oxlint-config/effect` or `@uinaf/oxlint-config/effect/vite-plus`
instead. Both add five `anti-slop-effect/*` rules and disable
`array-callback-return`, `react/rules-of-hooks` and `unicorn/catch-error-name`.
These entries allow `Effect.catch((cause) => …)` and leave catch bindings alone.

## Upgrade from v3

Five rules are off by default:

- `anti-slop/no-runtime-typeof`
- `anti-slop/no-unknown-parameters`
- `anti-slop/require-safety-comment-for-type-assertion`
- `quality/no-unsafe-dictionary-type`
- `quality/no-unknown-returns`

Unused disable directives fail the run, so delete `oxlint-disable` comments
for the rules you leave off. Local `"off"` lines for these rules can go.
To keep enforcing a rule, set it to `"error"` in your root `rules`.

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
- [Five rules off by default](https://github.com/uinaf/oxlint-config#upgrade-from-v3).
- `no-empty` with `allowEmptyCatch`, so an empty `catch {}` passes.
- The base and `/vite-plus` entries require `error` for catch bindings.
  When upgrading from v1, run `vp lint --fix` or `oxlint --fix` after upgrading
  your linter. The fix expands `{ cause }` to `{ cause: error }`.
- Some fixes can change runtime behavior, so the config disables
  `unicorn/prefer-at`, `unicorn/prefer-dom-node-append`,
  `unicorn/prefer-single-call`, `unicorn/no-useless-spread`,
  `unicorn/text-encoding-identifier-case` and
  `import/consistent-type-specifier-style`. `object-shorthand` checks
  properties only. `no-unused-vars` offers removing an unused import as a
  suggestion, because the import may run side effects.
  Other fixes still can, so review what `--fix` changed.
- In the `/vite-plus` entries, `vite-plus/prefer-vite-plus-imports`.
- [Effect rules and exceptions](https://github.com/uinaf/oxlint-config#effect) in the `/effect` entries.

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

[MIT](https://github.com/uinaf/oxlint-config/blob/main/LICENSE). The bundled anti-slop rules keep their MIT notices in
`dist/licenses/`.
