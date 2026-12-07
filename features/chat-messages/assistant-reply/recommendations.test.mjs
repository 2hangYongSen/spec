import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import Ajv2020 from 'ajv/dist/2020.js'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const cases = JSON.parse(read('./fixtures/cases.json'))
const schema = JSON.parse(read('../message-data/schemas/normalized-recommendation.schema.json'))
const validate = new Ajv2020().compile(schema)
// 原型用普通脚本支持直接打开本地 HTML。这里加载同一个筛选函数。
const selector = read('./design/select-recommendations.js')
const selectRecommendations = runInNewContext(selector + '\nselectRecommendations')

function checkItems(items, path) {
  assert(Array.isArray(items), `${path} 应为房源数组`)
  for (const [index, item] of items.entries()) {
    assert(validate(item), `${path}[${index}] ${JSON.stringify(validate.errors)}`)
  }
}

const base = cases.find(entry => entry.id === 'A-06').input.baseRecommendation
for (const id of ['A-01', 'A-03']) {
  test(`${id} 按场景数量组装可展示的归一化房源`, () => {
    for (const scenario of cases.find(entry => entry.id === id).input.cases) {
      const count = scenario.validRecommendationCount ?? 0
      const items = Array.from({ length: count }, (_, i) => ({
        ...base, source: 'unit', id: `rec-${i + 1}`, unitId: `unit-${i + 1}`,
      }))
      checkItems(items, 'propertyRecommendations')
      assert.equal(selectRecommendations(items).length, count)
    }
  })
}

for (const id of ['A-06', 'A-07']) {
  test(`${id} 列表输入和展示顺序`, () => {
    const { input, expected } = cases.find(entry => entry.id === id)
    const items = id === 'A-06'
      ? input.itemOverrides.map(item => ({ ...input.baseRecommendation, ...item }))
      : input.items
    checkItems(items, 'propertyRecommendations')
    assert.deepEqual(Array.from(selectRecommendations(items), item => item.id), expected.visibleIds)
  })
}

test('A-05 点按场景的归一化房源', () => {
  const { input } = cases.find(entry => entry.id === 'A-05')
  checkItems(input.reply.propertyRecommendations, 'reply.propertyRecommendations')
})

test('A-20 恢复前后的归一化房源', () => {
  const { input } = cases.find(entry => entry.id === 'A-20')
  checkItems(input.generatingReply.propertyRecommendations, 'generatingReply.propertyRecommendations')
  for (const [index, scenario] of input.cases.entries()) {
    for (const phase of ['recoveringReply', 'completedReply']) {
      checkItems(scenario[phase].propertyRecommendations, `cases[${index}].${phase}.propertyRecommendations`)
    }
  }
})
