#!/usr/bin/env bash
set -euo pipefail

version=$1
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
peer=$(node -p "require('vite-plus/package.json').version")
root=$PWD
cp package.json "$RUNNER_TEMP/original.json"
trap 'cp "$RUNNER_TEMP/original.json" "$root/package.json"' EXIT
node --input-type=module - "$version" <<'JS'
import fs from 'node:fs';
const pkg = JSON.parse(fs.readFileSync('package.json'));
pkg.version = process.argv[2];
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
JS
pnpm exec vp pack
pnpm pack --ignore-scripts --pack-destination "$RUNNER_TEMP"
archive="$RUNNER_TEMP/uinaf-oxlint-config-$version.tgz"
mv "$archive" package.tgz
archive="$PWD/package.tgz"
cd "$(mktemp -d)"
echo '{"private":true}' > package.json
npm install --ignore-scripts --no-audit --no-fund "$archive" "vite-plus@$peer"
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
for (const entry of ['', '/effect', '/vite-plus', '/effect/vite-plus']) {
  const config = await import('@uinaf/oxlint-config' + entry);
  assert.ok(config.default);
}
JS
echo "digest=$(openssl dgst -sha512 -binary "$archive" | openssl base64 -A)" >> "$GITHUB_OUTPUT"
