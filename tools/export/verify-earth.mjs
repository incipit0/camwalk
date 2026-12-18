// Optional integration check. Use a trusted local Earth Online checkout.
import { spawnSync } from 'node:child_process'
import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repository = process.argv[2]
if (!repository) throw new Error('Usage: node tools/export/verify-earth.mjs path/to/earthonline [file.glb ...]')
const results = fileURLToPath(new URL('../../test-results/', import.meta.url))
const check = path.join(results, 'earth-check')
const folder = path.join(results, 'building-export/material-colors')
const files = process.argv.slice(3)
if (!files.length) {
  for (const name of await readdir(folder)) if (name.endsWith('.glb')) files.push(path.join(folder, name))
}
if (!files.length) throw new Error('Export GLBs with --material-colors first')

// Keep the manifest, lock and build outputs outside both source trees.
const native = path.resolve(repository, 'native')
const assets = JSON.stringify(path.join(native, 'eo-assets').replaceAll('\\', '/'))
const manifest = path.join(check, 'Cargo.toml')
await mkdir(check, { recursive: true })
await copyFile(path.join(native, 'Cargo.lock'), path.join(check, 'Cargo.lock'))
await writeFile(
  manifest,
  `[package]
name = "camwalk-check"
version = "0.0.0"
edition = "2024"
publish = false

[[bin]]
name = "camwalk-check"
path = "../../tools/export/check_earth.rs"

[dependencies]
eo-assets = { path = ${assets} }
half = "2"
serde_json = "1"

[profile.dev]
debug = 0
`
)
const result = spawnSync('cargo', ['run', '--offline', '--manifest-path', manifest, '--', ...files], {
  stdio: 'inherit',
})
if (result.error) throw result.error
process.exitCode = result.status ?? 1
