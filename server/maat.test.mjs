import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPair, SignJWT } from 'jose'
import { generateMaat } from './maat.mjs'

const { publicKey, privateKey } = await generateKeyPair('RS256')
const jwt = await new SignJWT({}).setProtectedHeader({ alg: 'RS256' })
  .setIssuer('https://sheshat.eu.auth0.com/').setAudience('Zu1mt9Esj0A1pjQaN9FGfaHdTP58wK04')
  .setSubject('test').setIssuedAt().setExpirationTime('5m').sign(privateKey)
const auth = 'Bearer ' + jwt
const copy = { prompt: 'write a poster', mode: 'copy' }
const config = { key: 'test', jwks: publicKey }
const completion = content => Response.json({ choices: [{ message: { content } }] })

test('Ma’at rejects missing configuration, invalid sessions and oversized prompts before inference', async () => {
  const opts = { ...config, request: () => assert.fail() }
  assert.equal((await generateMaat(auth, copy, { ...opts, key: '' })).status, 503)
  assert.equal((await generateMaat('', copy, opts)).status, 401)
  assert.equal((await generateMaat(auth + 'invalid', copy, opts)).status, 401)
  assert.equal((await generateMaat(auth, { ...copy, prompt: 'a'.repeat(2001) }, opts)).status, 400)
})

test('Ma’at sends selected text to Qwen with server credentials', async () => {
  const result = await generateMaat(auth, { ...copy, selection: 'school fair' }, {
    ...config, request: (url, options) => {
      assert.equal(url, 'https://integrate.api.nvidia.com/v1/chat/completions')
      assert.equal(options.headers.Authorization, 'Bearer test')
      const data = JSON.parse(options.body)
      assert.equal(data.model, 'qwen/qwen4-35b-a3b')
      assert.match(data.messages[1].content, /school fair/)
      return completion('Discover science!')
    },
  })
  assert.deepEqual(result, { status: 200, body: { text: 'Discover science!' } })
})

test('Ma’at accepts bounded vector shapes and rejects unsafe or incomplete results', async () => {
  const send = content => generateMaat(auth, { ...copy, mode: 'vector' },
    { ...config, request: () => completion(content) })
  const shape = { type: 'rect', x: 10, y: 10, w: 20, h: 20, fill: '#9933cc' }
  assert.deepEqual((await send(JSON.stringify([shape]))).body.shapes, [shape])
  for (const content of ['<svg/>', '[]', JSON.stringify([{ ...shape, fill: 'url(example)' }])]) {
    assert.equal((await send(content)).status, 502)
  }
  assert.equal((await generateMaat(auth, copy, { ...config, request: () => new Response(null, { status: 429 }) })).status, 429)
})
