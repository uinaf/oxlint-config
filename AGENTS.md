# AGENTS.md

`@uinaf/oxlint-config`: the shared Oxlint config for uinaf TypeScript
repositories, published to npm. It layers no-comments and the anti-slop rules
nkzw lacks on `@cloudflare/oxlint-config`. Rules that belong upstream go to
Cloudflare, nkzw or anti-slop; repo-specific overrides stay in each consumer.
The [README](README.md) is the consumer contract.

## Invariants

- `vendor/anti-slop/` is an upstream copy plus the deviations its
  [`UPSTREAM.md`](vendor/anti-slop/UPSTREAM.md) lists. Record each local
  edit there; reapply them when copying a newer commit.
- Plugin specifiers use `import.meta.resolve("../dist/…")`, which resolves
  from `src/` and `dist/` alike. Keep both directories siblings.

## Commands

```bash
pnpm install --frozen-lockfile
pnpm exec vp config --no-agent   # git hooks
pnpm exec vp run verify
```
