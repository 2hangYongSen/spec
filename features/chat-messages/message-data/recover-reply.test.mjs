import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import Ajv2020 from 'ajv/dist/2020.js'
import { recoverReply } from './recover-reply.mjs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const { input, expected } = JSON.parse(read('./fixtures/cases.json')).find(entry => entry.id === 'A-20')
const validate = new Ajv2020().compile(JSON.parse(read('./schemas/normalized-recommendation.schema.json')))
const selector = read('../assistant-reply/design/select-recommendations.js')
const selectRecommendations = runInNewContext(selector + '\nselectRecommendations')

function checkSnapshot(messages, expectedReply) {
  const snapshot = [...input.baselineMessages, ...messages]
  for (const message of snapshot) {
    for (const item of message.propertyRecommendations ?? []) {
      assert(validate(item), JSON.stringify(validate.errors))
    }
  }
  assert.deepStrictEqual(recoverReply(input, snapshot, selectRecommendations), expectedReply)
}

test('消息数据 A-20 每个过渡快照均保留本轮思考', () => {
  for (const snapshot of input.waitingSnapshots) checkSnapshot(snapshot, expected.recovering)
})

test('消息数据 A-20 正式回复的标识、正文、思考来源与推荐', () => {
  assert.equal(input.cases.length, expected.completed.length)
  for (const [index, fields] of input.cases.entries()) {
    checkSnapshot([{ ...input.finalMessage, ...fields }], expected.completed[index])
  }
})
