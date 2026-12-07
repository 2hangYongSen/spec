import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import Ajv2020 from 'ajv/dist/2020.js'
import { toCardView } from './to-card-view.mjs'

const schema = JSON.parse(readFileSync(new URL('../../message-data/schemas/normalized-recommendation.schema.json', import.meta.url)))
const { baseRecommendation, cases } = JSON.parse(readFileSync(new URL('./fixtures/card-view.json', import.meta.url)))
const validateRecommendation = new Ajv2020().compile(schema)

for (const { id, name, input, expected } of cases) {
  test(`${id} ${name}`, () => {
    const recommendation = { ...baseRecommendation, ...input.recommendation }
    assert(validateRecommendation(recommendation), JSON.stringify(validateRecommendation.errors))

    const view = toCardView(recommendation, input.dictionaries)
    for (const [field, value] of Object.entries(expected)) {
      assert.deepStrictEqual(view[field], value, field)
    }
  })
}
