import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { after, before, test } from 'node:test'

let child
let baseUrl
let stub
let stubBaseUrl
let testDataDirectory
let probeRequests = 0
let generateRequests = 0
const TEST_API_KEY = 'test-invalid-key-not-a-secret'

function startStubServer() {
  return new Promise((resolve) => {
    stub = createServer((request, response) => {
      const url = new URL(request.url ?? '/', 'http://127.0.0.1')
      const chunks = []
      request.on('data', (chunk) => chunks.push(chunk))
      request.on('end', () => {
        if (url.pathname.includes(':generateContent')) generateRequests += 1
        else probeRequests += 1
        response.writeHead(400, { 'content-type': 'application/json' })
        response.end(JSON.stringify({
          error: {
            code: 400,
            message: 'API key not valid. Please pass a valid API key.',
            status: 'INVALID_ARGUMENT',
            details: [{ '@type': 'type.googleapis.com/google.rpc.ErrorInfo', reason: 'API_KEY_INVALID' }],
          },
        }))
      })
    })
    stub.listen(0, '127.0.0.1', () => {
      const address = stub.address()
      stubBaseUrl = `http://127.0.0.1:${address.port}`
      resolve()
    })
  })
}

function apiRequest(path, options = {}) {
  return fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      origin: baseUrl,
      ...(options.body ? { 'content-type': 'application/json' } : {}),
      ...(options.headers ?? {}),
    },
  })
}

const generationPayload = {
  profile: { grade: 4, subject: 'Science', topic: 'Photosynthesis' },
  source: {
    kind: 'text',
    name: 'Lesson notes',
    content: 'Plants use sunlight, water, and carbon dioxide to make glucose and release oxygen.',
  },
  constraints: {
    timeLimit: 15,
    readingLevel: 4,
    questionMix: { 'multiple-choice': 0.4, 'short-answer': 0.4, 'extended-response': 0.2 },
    standards: ['NGSS 4-LS1-1'],
  },
}

const swapPayload = {
  ...generationPayload,
  question: {
    id: 'q-1',
    type: 'short-answer',
    prompt: 'Explain how plants make food.',
    options: [],
    standardIds: [],
  },
  reason: 'Focus on chlorophyll',
}

before(async () => {
  await startStubServer()
  testDataDirectory = await mkdtemp(join(tmpdir(), 'classwork-ai-config-test-'))
  child = spawn(process.execPath, ['server/index.mjs'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      VERCEL: '0',
      CLASSWORK_AI_ENABLED: 'true',
      GEMINI_API_KEY: TEST_API_KEY,
      GEMINI_MODEL: 'gemini-3.6-flash',
      CLASSWORK_GEMINI_API_BASE: stubBaseUrl,
      CLASSWORK_ALLOWED_HOSTS: 'classwork.example',
      CLASSWORK_DATA_DIR: testDataDirectory,
      CLASSWORK_DISABLE_SQLITE: 'true',
      CLASSWORK_PORT: '0',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  baseUrl = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Timed out waiting for the test server.')), 8_000)
    let output = ''
    child.stdout.setEncoding('utf8')
    child.stdout.on('data', (chunk) => {
      output += chunk
      const match = output.match(/Classwork server ready at (http:\/\/127\.0\.0\.1:\d+)/)
      if (!match) return
      clearTimeout(timeout)
      resolve(match[1])
    })
    child.once('exit', (code) => {
      clearTimeout(timeout)
      reject(new Error(`Test server exited early with code ${code}.`))
    })
  })
})

after(async () => {
  if (child && child.exitCode === null) {
    child.kill('SIGTERM')
    await new Promise((resolve) => child.once('exit', resolve))
  }
  if (stub) {
    await new Promise((resolve) => stub.close(resolve))
  }
  if (testDataDirectory) await rm(testDataDirectory, { recursive: true, force: true })
})

test('health reports an invalid AI key instead of claiming AI is configured', async () => {
  probeRequests = 0
  const first = await apiRequest('/api/health')
  assert.equal(first.status, 200)
  const payload = await first.json()
  assert.equal(payload.ok, true)
  assert.equal(payload.aiEnabled, true)
  assert.equal(payload.aiConfigured, false)
  assert.equal(payload.aiAvailable, false)
  assert.equal(payload.aiStatus, 'invalid_key')
  assert.equal(payload.model, null)
  assert.doesNotMatch(JSON.stringify(payload), /test-invalid-key/)
  assert.equal(probeRequests, 1)

  const second = await apiRequest('/api/health')
  assert.equal(second.status, 200)
  await second.json()
  assert.equal(probeRequests, 1, 'health probe result is cached briefly')
})

test('invalid AI key fails generation once without retries or model fallbacks', async () => {
  generateRequests = 0
  const startedAt = Date.now()
  const response = await apiRequest('/api/generate', {
    method: 'POST',
    body: JSON.stringify(generationPayload),
  })
  assert.equal(response.status, 503)
  const payload = await response.json()
  assert.equal(payload.code, 'MODEL_AUTH_FAILED')
  assert.equal(payload.error, 'AI generation is not configured correctly on this server.')
  assert.doesNotMatch(JSON.stringify(payload), /test-invalid-key/)
  assert.equal(generateRequests, 1)
  assert.ok(Date.now() - startedAt < 3_000, 'no retry/backoff loop for rejected API keys')
})

test('invalid AI key fails swap once without retries or model fallbacks', async () => {
  generateRequests = 0
  const response = await apiRequest('/api/swap', {
    method: 'POST',
    body: JSON.stringify(swapPayload),
  })
  assert.equal(response.status, 503)
  const payload = await response.json()
  assert.equal(payload.code, 'MODEL_AUTH_FAILED')
  assert.equal(payload.error, 'AI generation is not configured correctly on this server.')
  assert.equal(generateRequests, 1)
})
