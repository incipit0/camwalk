// Both offline reports embed the same search code and need no local server.
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

export async function browserSearch() {
  const source = await readFile(new URL('search.ts', import.meta.url), 'utf8')
  return ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText
}
