import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

test('The dropped kerbs match the streets and their footways', async () => {
  // The tool writes the file from the same street data. A merge or a new footway can leave it behind.
  const tool = fileURLToPath(new URL('../../tools/terrain/footway-gaps.ts', import.meta.url))
  const { stdout } = await promisify(execFile)(process.execPath, ['--import', 'tsx', tool, '--check'])
  assert.match(stdout, /Dropped sections on \d+ ways/)
})
