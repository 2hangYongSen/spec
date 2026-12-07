import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { test } from 'node:test'

for (const root of ['features', 'pages', '_shared']) {
  const paths = readdirSync(root, { recursive: true })
  for (const path of paths.filter(path => basename(path) === 'cases.json' && basename(dirname(path)) === 'fixtures')) {
    const filename = join(root, path)
    test(filename, () => {
      const cases = JSON.parse(readFileSync(filename, 'utf8'))
      assert(Array.isArray(cases), '用例文件应为数组')
      const spec = readFileSync(join(dirname(filename), '../README.md'), 'utf8')
      const ids = new Set(spec.match(/\bA-\d+\b/g))
      for (const [index, entry] of cases.entries()) {
        assert(entry && typeof entry === 'object', `用例 [${index}] 应为对象`)
        assert(ids.has(entry.id), `用例 [${index}] 的编号 ${entry.id} 未在所属 README 中找到`)
        for (const field of ['input', 'expected']) {
          assert(Object.hasOwn(entry, field), `${entry.id} [${index}] 缺少 ${field}`)
        }
      }
    })
  }
}
