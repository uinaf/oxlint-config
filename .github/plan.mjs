import { analyzeCommits } from "@semantic-release/commit-analyzer";
import { generateNotes } from "@semantic-release/release-notes-generator";
import { execFileSync } from "node:child_process";
import { appendFileSync, writeFileSync } from "node:fs";
import semver from "semver";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const preset = { preset: "conventionalcommits" };

export async function plan(gitTag, candidate, tags) {
  const version = gitTag.slice(1);

  if (!/^v\d+\.\d+\.\d+$/.test(gitTag) || !semver.valid(version)) {
    throw new Error("Expected an immutable stable release");
  }

  for (const tag of tags) {
    if (/^v\d+\.\d+\.\d+$/.test(tag) && semver.gt(tag, version)) {
      throw new Error(`Reconcile ${tag} before planning another release`);
    }
  }

  const base = git("rev-parse", `refs/tags/${gitTag}^{commit}`);
  const gitHead = git("rev-parse", `${candidate}^{commit}`);
  const common = git("merge-base", base, gitHead);

  if (common === gitHead) {
    return;
  }

  if (common !== base) {
    throw new Error("Release and candidate histories diverged");
  }

  const fields = git("log", "-z", "--format=%H%x00%cI%x00%B", `${base}..${gitHead}`).split("\0");
  const commits = [];

  for (let i = 0; i < fields.length - 1; i += 3) {
    commits.push({
      hash: fields[i],
      committerDate: new Date(fields[i + 1]),
      message: fields[i + 2].trim(),
    });
  }

  const context = {
    commits,
    cwd: process.cwd(),
    lastRelease: { gitTag, version },
    logger: { log() {} },
    options: { repositoryUrl: "https://github.com/uinaf/oxlint-config" },
  };

  const type = await analyzeCommits(preset, context);

  if (!type) {
    return;
  }

  const next = semver.inc(version, type);
  const nextRelease = { type, version: next, gitHead, gitTag: `v${next}` };
  const notes = await generateNotes(preset, { ...context, nextRelease });

  return { version: next, notes };
}

if (import.meta.main) {
  const head = git("rev-parse", "HEAD");
  const result = await plan(process.env.LAST_TAG, head, git("tag", "--list").split("\n"));

  if (result) {
    writeFileSync("notes.md", result.notes);
    appendFileSync(process.env.GITHUB_OUTPUT, `version=${result.version}\n`);
  }
}
