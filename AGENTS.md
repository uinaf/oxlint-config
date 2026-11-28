# AGENTS.md

`@uinaf/oxlint-config`: the shared Oxlint config for TypeScript repositories
in uinaf, altaywtf and put.io, published to npm. It layers no-comments and
the anti-slop rules nkzw lacks on `@cloudflare/oxlint-config`. Rules that
belong upstream go to Cloudflare, nkzw or anti-slop; repo-specific overrides
stay in each consumer. The [README](README.md) is the consumer contract;
[uinaf/oxlint-plugin-no-comments#21](https://github.com/uinaf/oxlint-plugin-no-comments/issues/21)
tracks the rollout.

## Invariants

- `@cloudflare/oxlint-config` is pinned exactly. Renovate bumps it.
- `vendor/anti-slop/` is an upstream copy plus the deviations its
  [`UPSTREAM.md`](vendor/anti-slop/UPSTREAM.md) lists. Record each local
  edit there; reapply them when copying a newer commit. Its licenses ship in
  `dist/licenses/`.
- Plugin specifiers use `import.meta.resolve("../dist/…")`, which resolves
  from `src/` and `dist/` alike. Keep both directories siblings.
- `types/` holds the published declarations by hand. Change them with the
  exports in `src/`.
- `test/fixtures/` holds one violation per added rule, linted through the
  package's own `exports`. Keep Oxfmt and the repo's own lint off it.
- The repo lints itself with `./src/index.ts`, so `lint` depends on `pack`.
- Every push to `main` publishes to npm through
  [`release.yml`](.github/workflows/release.yml). Commit prefixes decide the
  version.

## Commands

```bash
pnpm install --frozen-lockfile
pnpm exec vp config --no-agent   # git hooks
pnpm exec vp run verify
```
