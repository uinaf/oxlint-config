# AGENTS.md

This config layers no-comments and the anti-slop rules nkzw lacks on `@cloudflare/oxlint-config`.
Keep repo-specific overrides in the consumer. Send upstream rules to
Cloudflare, nkzw or anti-slop. The [README](README.md) is the consumer contract.

## Invariants

- `vendor/anti-slop/` is an upstream copy plus the deviations its
  [`UPSTREAM.md`](vendor/anti-slop/UPSTREAM.md) lists. Record each local
  edit there; reapply them when copying a newer commit.
- Keep `src/` and `dist/` siblings so `import.meta.resolve("../dist/…")`
  finds the bundled anti-slop plugins from either directory.

## Commands

```bash
pnpm install --frozen-lockfile   # also sets up the git hook
pnpm exec vp run verify
```
