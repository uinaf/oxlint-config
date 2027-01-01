import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, test } from "vite-plus/test";

interface Diagnostic {
  code: string;
  filename: string;
}

const vp = fileURLToPath(new URL("../node_modules/.bin/vp", import.meta.url));
const oxlint = fileURLToPath(new URL("../node_modules/.bin/oxlint", import.meta.url));

function lint(fixture: string): Array<Diagnostic> {
  const result = spawnSync(vp, ["lint", "-f", "json"], {
    cwd: fileURLToPath(new URL(`fixtures/${fixture}/`, import.meta.url)),
    encoding: "utf8",
  });

  const report: { diagnostics: Array<Diagnostic> } = JSON.parse(result.stdout);

  return report.diagnostics;
}

const expected = {
  base: {
    "catch-shorthand-cause.ts": "unicorn(catch-error-name)",
    "duplicate-imports.ts": "import(no-duplicates)",
    "empty-export.ts": "typescript(no-useless-empty-export)",
    "promise-static.js": "promise(no-new-statics)",
    "no-comments.ts": "uinaf(no-comments)",
    "no-module-mocking.test.ts": "anti-slop(no-module-mocking)",
    "no-shape-in-symbol-names.ts": "anti-slop(no-shape-in-symbol-names)",
    "prefer-vite-plus-imports.ts": "vite-plus(prefer-vite-plus-imports)",
    "require-readable-spacing.ts": "anti-slop(require-readable-spacing)",
    "require-safety-comment-for-type-assertion.ts": "typescript(no-unsafe-type-assertion)",
    "type-aware.ts": "typescript(no-floating-promises)",
  },
  effect: {
    "no-manual-effect-error-tag.ts": "anti-slop-effect(no-manual-effect-error-tag)",
    "no-manual-tag-comparison.ts": "anti-slop-effect(no-manual-tag-comparison)",
    "no-manual-tagged-construction.ts": "anti-slop-effect(no-manual-tagged-construction)",
    "no-service-constructor-imports.ts": "anti-slop-effect(no-service-constructor-imports)",
    "prefer-vite-plus-imports.ts": "vite-plus(prefer-vite-plus-imports)",
    "prefer-effect-match.ts": "anti-slop-effect(prefer-effect-match)",
    "require-safety-comment-for-type-assertion.ts": "typescript(no-unsafe-type-assertion)",
  },
  "consumer-rules": {
    "no-runtime-typeof.ts": "anti-slop(no-runtime-typeof)",
    "no-unknown-parameters.ts": "anti-slop(no-unknown-parameters)",
    "require-safety-comment-for-type-assertion.ts":
      "anti-slop(require-safety-comment-for-type-assertion)",
    "unsafe-dictionary.ts": "quality(no-unsafe-dictionary-type)",
    "unknown-returns.ts": "quality(no-unknown-returns)",
  },
  "consumer-rules-effect": {
    "no-runtime-typeof.ts": "anti-slop(no-runtime-typeof)",
    "no-unknown-parameters.ts": "anti-slop(no-unknown-parameters)",
    "require-safety-comment-for-type-assertion.ts":
      "anti-slop(require-safety-comment-for-type-assertion)",
    "unsafe-dictionary.ts": "quality(no-unsafe-dictionary-type)",
    "unknown-returns.ts": "quality(no-unknown-returns)",
  },
};

describe.each(Object.entries(expected))("the %s entry under vp lint", (fixture, rules) => {
  const diagnostics = lint(fixture);

  test.each(Object.entries(rules))("flags %s with %s", (filename, code) => {
    const codes = diagnostics.filter((d) => d.filename === filename).map((d) => d.code);

    expect(codes).toContain(code);
  });
});

const clean = {
  base: [
    "catch-callback-unknown.ts",
    "console.ts",
    "empty-catch.ts",
    "e2e/empty-fixture-pattern.ts",
    "e2e/fixtures.ts",
    "no-runtime-typeof.ts",
    "unsafe-dictionary.ts",
    "unknown-returns.ts",
    "widening-assertion.ts",
  ],
  "consumer-rules": ["floating-promise.ts"],
  "consumer-rules-effect": ["floating-promise.ts"],
  effect: [
    "effect-catch-argument.ts",
    "effect-catch-cause.ts",
    "effect-map-callback.ts",
    "no-runtime-typeof.ts",
    "platform-error.ts",
    "service-use.ts",
    "unsafe-dictionary.ts",
    "unknown-returns.ts",
  ],
};

describe.each(Object.entries(clean))("the %s fixture under vp lint", (fixture, files) => {
  const diagnostics = lint(fixture);

  test.each(files)("leaves %s clean", (filename) => {
    const codes = diagnostics.filter((d) => d.filename === filename).map((d) => d.code);

    expect(codes).toStrictEqual([]);
  });
});

const quietByDefault = {
  base: {
    "no-runtime-typeof.ts": "anti-slop(no-runtime-typeof)",
    "no-unknown-parameters.ts": "anti-slop(no-unknown-parameters)",
    "require-safety-comment-for-type-assertion.ts":
      "anti-slop(require-safety-comment-for-type-assertion)",
    "unsafe-dictionary.ts": "quality(no-unsafe-dictionary-type)",
    "unknown-returns.ts": "quality(no-unknown-returns)",
  },
  effect: {
    "no-runtime-typeof.ts": "anti-slop(no-runtime-typeof)",
    "no-unknown-parameters.ts": "anti-slop(no-unknown-parameters)",
    "require-safety-comment-for-type-assertion.ts":
      "anti-slop(require-safety-comment-for-type-assertion)",
    "unsafe-dictionary.ts": "quality(no-unsafe-dictionary-type)",
    "unknown-returns.ts": "quality(no-unknown-returns)",
  },
};

describe.each(Object.entries(quietByDefault))(
  "the %s entry leaves the quiet rules off by default",
  (fixture, rules) => {
    const diagnostics = lint(fixture);

    test.each(Object.entries(rules))("leaves %s without %s", (filename, code) => {
      const codes = diagnostics.filter((d) => d.filename === filename).map((d) => d.code);

      expect(codes).not.toContain(code);
    });
  },
);

const extendsOnly = [
  { entry: "index", command: oxlint, args: [] },
  { entry: "effect", command: oxlint, args: [] },
  { entry: "vite-plus", command: vp, args: ["lint"] },
  { entry: "effect-vite-plus", command: vp, args: ["lint"] },
];

describe("a consumer that sets extends only", () => {
  test.each(extendsOnly)("fails on a type error with the $entry entry", (consumer) => {
    const result = spawnSync(consumer.command, [...consumer.args, "-f", "json"], {
      cwd: fileURLToPath(new URL(`fixtures/extends-only/${consumer.entry}/`, import.meta.url)),
      encoding: "utf8",
      env: { ...process.env, VP_VERSION: undefined },
    });

    const report: { diagnostics: Array<Diagnostic> } = JSON.parse(result.stdout);

    expect(report.diagnostics.map((d) => `${d.filename} ${d.code}`)).toStrictEqual([
      "type-error.ts typescript(TS2322)",
    ]);
    expect(result.status).toBe(1);
  });
});

const unchangedByFix = [
  "dom-append.ts",
  "encoding.ts",
  "object-shorthand.ts",
  "prefer-at.ts",
  "single-call.ts",
  "type-specifier.ts",
  "unused-import.ts",
  "useless-spread.ts",
];

describe("vp lint --fix on the autofix fixture", () => {
  const source = fileURLToPath(new URL("fixtures/autofix/", import.meta.url));
  const target = mkdtempSync(fileURLToPath(new URL("fixtures/.autofix-", import.meta.url)));

  afterAll(() => {
    rmSync(target, { force: true, recursive: true });
  });

  cpSync(source, target, { recursive: true });
  const catchFixture = "catch-shorthand-cause.ts";
  cpSync(join(source, "../base", catchFixture), join(target, catchFixture));
  const result = spawnSync(vp, ["lint", "--fix", "-f", "json"], { cwd: target, encoding: "utf8" });

  test("renames the binding and preserves Error.cause", () => {
    const fixed = readFileSync(join(target, catchFixture), "utf8");

    expect(fixed).toContain("catch (error)");
    expect(fixed).toContain('new Error("load failed", { cause: error })');
  });

  test("lints the copy", () => {
    const report: { diagnostics: Array<Diagnostic> } = JSON.parse(result.stdout);

    const codes = report.diagnostics
      .filter((d) => d.filename === "unused-import.ts")
      .map((d) => d.code);

    expect(codes).toContain("eslint(no-unused-vars)");
  });

  test.each(unchangedByFix)("leaves %s unchanged", (filename) => {
    expect(readFileSync(join(target, filename), "utf8")).toBe(
      readFileSync(join(source, filename), "utf8"),
    );
  });
});

interface PackageManifest {
  dependencies: Record<string, string>;
  exports: Record<string, { default: string; types: string }>;
}

function readPackageManifest(): PackageManifest {
  const manifest: PackageManifest = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8"),
  );

  return manifest;
}

function declaredExports(source: string): Array<string> {
  const names = new Set<string>();

  if (/^export\s+default\b/mu.test(source)) {
    names.add("default");
  }

  for (const match of source.matchAll(
    /^export\s+declare\s+(?:const|let|var|function|class)\s+(\w+)/gmu,
  )) {
    const name = match[1];

    if (name !== undefined) {
      names.add(name);
    }
  }

  for (const match of source.matchAll(/^export\s*\{([^}]+)\}/gmu)) {
    const list = match[1] ?? "";

    for (const item of list.split(",")) {
      const trimmed = item.trim();

      if (trimmed === "") {
        continue;
      }

      const alias = trimmed.split(/\s+as\s+/u).at(-1);

      if (alias !== undefined) {
        names.add(alias);
      }
    }
  }

  return [...names].toSorted();
}

test("pins @cloudflare/oxlint-config to an exact version", () => {
  const pkg = readPackageManifest();
  const version = pkg.dependencies["@cloudflare/oxlint-config"];

  expect(version).toMatch(/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/u);
  expect(version).not.toMatch(/^[~^]/u);
});

describe("published type declarations match package.json exports and src/", () => {
  const pkg = readPackageManifest();

  test.each(Object.entries(pkg.exports))(
    "%s declares the same exports as src/",
    async (_subpath, entry) => {
      const typesPath = new URL(`../${entry.types}`, import.meta.url);

      const srcPath = new URL(
        entry.default.replace(/^\.\/dist\/(.+)\.js$/u, "../src/$1.ts"),
        import.meta.url,
      );

      expect(existsSync(typesPath)).toBe(true);

      const srcModule: object = await import(srcPath.href);
      const runtimeExports = Object.keys(srcModule).toSorted();
      const typeExports = declaredExports(readFileSync(typesPath, "utf8"));

      expect(runtimeExports).toStrictEqual(["default", "env", "ignorePatterns", "options"]);
      expect(typeExports).toStrictEqual(runtimeExports);
    },
  );
});
