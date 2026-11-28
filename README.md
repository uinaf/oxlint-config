# @uinaf/oxlint-config

The shared Oxlint config for uinaf TypeScript repositories. It extends
[`@cloudflare/oxlint-config`](https://github.com/cloudflare/oxlint-config)
and adds:

- `uinaf/no-comments` from
  [`@uinaf/oxlint-plugin-no-comments`](https://github.com/uinaf/oxlint-plugin-no-comments).
- Six [anti-slop](https://github.com/dmmulroy/anti-slop) rules nkzw lacks:
  `no-module-mocking`, `no-runtime-typeof`, `no-shape-in-symbol-names`,
  `no-unknown-parameters`, `require-readable-spacing`,
  `require-safety-comment-for-type-assertion`.
- `no-empty` with `allowEmptyCatch`, so an empty `catch {}` passes.
- In the `/vite-plus` entries, `vite-plus/prefer-vite-plus-imports`.
- In the `/effect` entries, the five `anti-slop-effect/*` rules.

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

Vite+ 1.8 takes `options` (type-aware linting) through `extends`. Add
`options: { ...options, typeCheck: true }` to report TypeScript errors too.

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
instead. It is the same config plus the Effect rules.

## Adopt

1. Extend the config with newly failing rules turned off, in one passing
   commit.
2. Turn each rule back on in its own commit, with its fixes.

## License

MIT. The bundled anti-slop rules keep their MIT notices in
`dist/licenses/`.
