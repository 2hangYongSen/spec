import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { resolveCertifications } from './certification/reference.mjs'
import { formatAmount, formatAreaRange, formatRoomLayout } from './formatting/reference.mjs'

const operations = { formatAmount, formatAreaRange, formatRoomLayout, resolveCertifications }
for (const scope of ['formatting', 'certification']) {
  const cases = JSON.parse(readFileSync(new URL(`./${scope}/fixtures/cases.json`, import.meta.url)))
  for (const { id, name, operation, input, expected } of cases) {
    test(`${scope} ${id} ${name}`, () => {
      assert.deepStrictEqual(operations[operation](...input), expected)
    })
  }
}
