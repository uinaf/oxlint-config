# anti-slop

- Source: [dmmulroy/anti-slop](https://github.com/dmmulroy/anti-slop), commit `63dbb09f73438e550a6991dc6d778f979ffbf183`, `src/` without its tests.
- Same rule code as commit `13909c9e07590f5a85d93c62712259fe14a883f7`, which the repositories that vendor anti-slop today copied.
- License: MIT, in [`LICENSE`](LICENSE). The vendored ESLint Stylistic code keeps its own [`UPSTREAM.md`](vendor/eslint-stylistic/UPSTREAM.md) and `LICENSE`.
- `vp pack` builds `index.ts` to `dist/anti-slop.js` and `effect/index.ts` to `dist/anti-slop-effect.js`.
- Deviations: none. Edit nothing here; take upstream changes by copying a newer commit.
