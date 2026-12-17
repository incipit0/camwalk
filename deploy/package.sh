#!/usr/bin/env bash
# Run from the checkout, after the web build, on the same Linux/Node ABI as the VM.
set -euo pipefail
revision=$(git rev-parse HEAD)
[[ "$revision" == "${GITHUB_SHA:-$revision}" ]]
test -s client/dist/index.html
archive="$PWD/camwalk.tgz"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
stage="$tmp/source"
mkdir "$stage" "$tmp/releases"
export PYTHONPATH="$PWD/deploy"
runtime=(package.json package-lock.json server/package.json server/src shared)
git archive "$revision" -- "${runtime[@]}" client/package.json LICENSE NOTICE THIRD_PARTY_NOTICES.md |
  tar -x -C "$stage"
git ls-tree -r "$revision" -- "${runtime[@]}" | sha256sum | cut -d' ' -f1 > "$stage/RUNTIME_SHA"
printf '%s\n' "$revision" > "$stage/REVISION"
cp -R client/dist "$stage/client/dist"
cp "$stage/REVISION" "$stage/client/dist/revision.txt"
cd "$stage"
npm ci --omit=dev --workspace=server --workspace=shared --no-audit --no-fund
# Ship regular files only. npm's relative .bin and workspace links are not
# portable across tar extraction filters. Node only needs the shared workspace.
unlink node_modules/@camwalk/shared
cp -R shared node_modules/@camwalk/shared
tar --hard-dereference --exclude=.bin --exclude=./node_modules/@camwalk/server -czf "$archive" .
# Use the VM's extractor and test what was actually shipped, including native SQLite.
digest=$(sha256sum "$archive" | cut -d' ' -f1)
extracted=$(python3 -B - "$tmp" "$archive" "$revision" "$digest" <<'PY'
from pathlib import Path
import sys
from release import stage
print(stage(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3], sys.argv[4]))
PY
)
cd "$extracted"
node --import tsx --input-type=module <<'JS'
import { createWorld } from './server/src/world.ts'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const app = createWorld(':memory:')
app.http.listen(0, '127.0.0.1')
await once(app.http, 'listening')
try {
  const origin = 'http://127.0.0.1:' + app.http.address().port
  const html = await (await fetch(origin)).text()
  assert.match(html, /<title>CamWalk/)
  const entry = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1]
  assert.ok(entry && (await fetch(origin + entry, { method: 'HEAD' })).ok)
  const panorama = await fetch(origin + '/panoramas/cambridge.jpg', { method: 'HEAD' })
  assert.ok(panorama.ok && panorama.headers.get('content-type') === 'image/jpeg')
  assert.equal(await (await fetch(origin + '/revision.txt')).text(), readFileSync('REVISION', 'utf8'))
  assert.ok((await fetch(origin + '/api/session')).ok)
} finally {
  await app.close()
}
JS
