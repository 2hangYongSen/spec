import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createConfig, lint } from '@redocly/openapi-core'
import Ajv from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import { parse } from 'yaml'

const apiDirectory = new URL('./', import.meta.url)
const ajv = new Ajv({ allErrors: true, allowUnionTypes: true, strictTypes: false })
addFormats(ajv)
const lintConfig = await createConfig({
  rules: {
    struct: 'error',
    'no-unresolved-refs': 'error',
    'path-parameters-defined': 'error',
    'operation-operationId-unique': 'error',
  },
})
const documents = new Map()
let exampleCount = 0
let inlineSchemaCount = 0

function readDocument(url) {
  if (!documents.has(url.href)) {
    const text = readFileSync(url, 'utf8')
    const extension = extname(url.pathname)
    documents.set(url.href, extension === '.json' ? JSON.parse(text) : parse(text))
  }
  return documents.get(url.href)
}

function resolveReference(reference, base) {
  const source = new URL(reference, base)
  const pointer = decodeURIComponent(source.hash.slice(1))
  source.hash = ''
  let value = readDocument(source)
  if (pointer) {
    assert(pointer.startsWith('/'), `Expected a JSON Pointer in ${reference}`)
    for (const token of pointer.slice(1).split('/')) {
      const key = token.replaceAll('~1', '/').replaceAll('~0', '~')
      assert(value && Object.hasOwn(value, key), `Missing reference: ${reference} in ${base.pathname}`)
      value = value[key]
    }
  }
  return { source, value }
}

function validate(value, validator, label) {
  assert(validator(value), `${label}\n${ajv.errorsText(validator.errors, { separator: '\n' })}`)
}

function schemaValidator(schema, source) {
  const id = new URL(source)
  id.searchParams.set('example-schema', ++inlineSchemaCount)
  return ajv.compile({ $id: id.href, ...schema })
}

function ssePayloads(sample, label) {
  const payloads = sample.replaceAll(/\r\n?/g, '\n').split(/\n\n+/)
    .map(frame => frame.split('\n').filter(line => line.startsWith('data:'))
      .map(line => line.slice(5).replace(/^ /, '')).join('\n'))
    .filter(Boolean)
  assert(payloads.length, `${label} has no SSE data frames`)
  return payloads.map(payload => JSON.parse(payload))
}

function checkExamples(mediaType, media, validator, source, label) {
  const examples = Object.entries(media.examples ?? {})
  if (Object.hasOwn(media, 'example')) examples.push(['default', { value: media.example }])
  for (const [name, entry] of examples) {
    const exampleLabel = `${label} example ${name}`
    const { value: example, source: exampleSource } = entry.$ref
      ? resolveReference(entry.$ref, source)
      : { value: entry, source }
    const exampleUrl = example.externalValue && new URL(example.externalValue, exampleSource)
    const value = exampleUrl
      ? readFileSync(exampleUrl, 'utf8')
      : example.value
    assert(validator, `${exampleLabel} has no schema`)

    if (mediaType === 'text/event-stream') {
      assert.equal(typeof value, 'string', exampleLabel)
      validate(value, validator, exampleLabel)
      const eventSchema = new URL(media['x-sse-event-schema'], source)
      const eventValidator = ajv.getSchema(eventSchema.href)
      assert(eventValidator, `${exampleLabel} has an unknown SSE event schema: ${eventSchema.pathname}`)
      for (const [index, payload] of ssePayloads(value, exampleLabel).entries()) {
        validate(payload, eventValidator, `${exampleLabel}, frame ${index + 1}`)
      }
    } else {
      const isJson = mediaType === 'application/json' || mediaType.endsWith('+json')
      const data = exampleUrl && isJson ? JSON.parse(value) : value
      validate(data, validator, exampleLabel)
    }
    exampleCount++
  }
}

function checkContent(container, context, label) {
  if (!container) return
  const { value, source } = container.$ref
    ? resolveReference(container.$ref, context)
    : { value: container, source: context }
  for (const [mediaType, media] of Object.entries(value.content ?? {})) {
    const validator = media.schema && schemaValidator(media.schema, source)
    checkExamples(mediaType, media, validator, source, label)
  }
}

function checkPathItem(route, item, rootSource) {
  const { value, source } = item.$ref
    ? resolveReference(item.$ref, rootSource)
    : { value: item, source: rootSource }
  for (const method of ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace']) {
    const operation = value[method]
    if (!operation) continue
    const label = `${method.toUpperCase()} ${route}`
    checkContent(operation.requestBody, source, `${label} request`)
    for (const [status, response] of Object.entries(operation.responses)) {
      checkContent(response, source, `${label} response ${status}`)
    }
  }
}

const domains = readdirSync(apiDirectory, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => new URL(`${entry.name}/`, apiDirectory))
const schemaFiles = domains.flatMap(domain =>
  readdirSync(domain, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.schema.json'))
    .map(entry => pathToFileURL(join(entry.parentPath, entry.name))),
)

for (const schema of schemaFiles) ajv.addSchema(readDocument(schema), schema.href)
for (const schema of schemaFiles) ajv.getSchema(schema.href)

for (const domain of domains) {
  const source = new URL('openapi.yaml', domain)
  const openapi = readDocument(source)
  const label = relative(fileURLToPath(apiDirectory), fileURLToPath(source))
  const problems = await lint({ ref: fileURLToPath(source), config: lintConfig })
  const errors = problems.filter(problem => problem.severity === 'error')
    .map(problem => `${problem.ruleId} ${problem.location[0]?.pointer ?? ''} ${problem.message}`)
  assert(!errors.length, `${label}\n${errors.join('\n')}`)
  for (const [route, item] of Object.entries(openapi.paths ?? {})) {
    checkPathItem(route, item, source)
  }
}

console.log(`API check passed: ${domains.length} OpenAPI document(s), ${schemaFiles.length} JSON Schema file(s), ${exampleCount} example(s).`)
