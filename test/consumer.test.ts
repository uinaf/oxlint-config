import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, test } from "vite-plus/test";

interface Diagnostic {
  code: string;
  filename: string;
}

const vp = fileURLToPath(new URL("../node_modules/.bin/vp", import.meta.url));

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
    "erasing-op.ts": "oxc(erasing-op)",
    "no-comments.ts": "uinaf(no-comments)",
    "no-module-mocking.test.ts": "anti-slop(no-module-mocking)",
    "no-runtime-typeof.ts": "anti-slop(no-runtime-typeof)",
    "no-shape-in-symbol-names.ts": "anti-slop(no-shape-in-symbol-names)",
    "prefer-vite-plus-imports.ts": "vite-plus(prefer-vite-plus-imports)",
    "no-unknown-parameters.ts": "anti-slop(no-unknown-parameters)",
    "require-readable-spacing.ts": "anti-slop(require-readable-spacing)",
    "require-safety-comment-for-type-assertion.ts":
      "anti-slop(require-safety-comment-for-type-assertion)",
    "type-aware.ts": "typescript(no-floating-promises)",
  },
  effect: {
    "no-manual-effect-error-tag.ts": "anti-slop-effect(no-manual-effect-error-tag)",
    "no-manual-tag-comparison.ts": "anti-slop-effect(no-manual-tag-comparison)",
    "no-manual-tagged-construction.ts": "anti-slop-effect(no-manual-tagged-construction)",
    "no-service-constructor-imports.ts": "anti-slop-effect(no-service-constructor-imports)",
    "prefer-vite-plus-imports.ts": "vite-plus(prefer-vite-plus-imports)",
    "prefer-effect-match.ts": "anti-slop-effect(prefer-effect-match)",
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
    "catch-shorthand-cause.ts",
    "empty-catch.ts",
    "e2e/empty-fixture-pattern.ts",
    "e2e/fixtures.ts",
    "widening-assertion.ts",
  ],
  "consumer-rules": ["floating-promise.ts"],
  effect: [
    "effect-catch-argument.ts",
    "effect-map-callback.ts",
    "platform-error.ts",
    "service-use.ts",
  ],
};

describe.each(Object.entries(clean))("the %s fixture under vp lint", (fixture, files) => {
  const diagnostics = lint(fixture);

  test.each(files)("leaves %s clean", (filename) => {
    const codes = diagnostics.filter((d) => d.filename === filename).map((d) => d.code);

    expect(codes).toStrictEqual([]);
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
  const result = spawnSync(vp, ["lint", "--fix", "-f", "json"], { cwd: target, encoding: "utf8" });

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
