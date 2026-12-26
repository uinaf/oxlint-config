import assert from "node:assert/strict";
import test from "node:test";
import { plan } from "./plan.mjs";

test("reproduce the last release with only the previous tags visible", async () => {
  const result = await plan("v1.0.6", "v1.0.7", ["v1.0.6"]);
  assert.equal(result.version, "1.0.7");
  assert.match(result.notes, /update vite-plus toolchain/);
});

test("skip a stale candidate or a CI-only change", async () => {
  assert.equal(await plan("v1.0.7", "v1.0.6", []), undefined);
  assert.equal(await plan("v1.0.7", "ee9ebb3797502b6f915e2ba1b1ccc9ffe5eecd1c", []), undefined);
});

test("stop for an unfinished release", async () => {
  await assert.rejects(plan("v1.0.6", "HEAD", ["v1.0.7"]), /Reconcile/);
  await assert.rejects(plan("main", "HEAD", []), /immutable/);
});
