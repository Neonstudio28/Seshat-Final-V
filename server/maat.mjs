import { createRemoteJWKSet, jwtVerify } from 'jose'

const issuer = 'https://sheshat.eu.auth0.com/'
const audience = 'Zu1mt9Esj0A1pjQaN9FGfaHdTP58wK04'
const keys = createRemoteJWKSet(new URL('.well-known/jwks.json', issuer))
const model = 'qwen/qwen4-35b-a3b'
const endpoint = 'https://integrate.api.nvidia.com/v1/chat/completions'
const limits = new Map()

// Best-effort per-instance throttling in addition to the authenticated endpoint.
function allowed(subject) {
  const now = Date.now()
  for (const [id, entry] of limits) if (entry.until <= now) limits.delete(id)
  const entry = limits.get(subject) || { count: 0, until: now + 60000 }
  limits.set(subject, entry)
  return ++entry.count <= 10
}

const vectorInstructions = `Create a polished flat vector illustration for a design canvas.
Return only a JSON array of 1 to 32 shapes in back-to-front order on a 1000 by 1000 grid.
Each shape has exactly these fields: {"type":"ellipse","x":100,"y":100,"w":800,"h":800,"fill":"#6655cc"}.
Use only rect, ellipse or triangle. x and y are top-left, w and h positive dimensions.
Stay inside the grid. Use six-digit hex colors. No markup, text or markdown.`

function parseVector(content) {
  const shapes = JSON.parse(content.replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi, ''))
  if (!Array.isArray(shapes) || !shapes.length || shapes.length > 32) throw new Error()
  return shapes.map(({ type, x, y, w, h, fill }) => {
    if (!['rect', 'ellipse', 'triangle'].includes(type) ||
        ![x, y, w, h].every(Number.isFinite) || x < 0 || y < 0 || w < 1 || h < 1 ||
        x + w > 1000 || y + h > 1000 || typeof fill !== 'string' || !/^#[a-f0-9]{6}$/i.test(fill)) throw new Error()
    return { type, x, y, w, h, fill }
  })
}

const failure = (status, error) => ({ status, body: { error } })

export async function generateMaat(authorization, body, {
  key = process.env.NVIDIA_API_KEY?.trim(), jwks = keys, request = fetch,
} = {}) {
  if (!key) return failure(503, "Ma'at is awaiting NVIDIA API configuration.")
  const { prompt, mode, selection = '' } = body ?? {}
  if (!['copy', 'vector'].includes(mode) || typeof prompt !== 'string' || !prompt.trim() ||
      prompt.length > 2000 || typeof selection !== 'string' || selection.length > 4000) {
    return failure(400, 'Enter a prompt up to 2,000 characters and select at most 4,000 characters.')
  }
  const token = /^Bearer (\S+)$/i.exec(authorization || '')?.[1]
  if (!token) return failure(401, 'Sign in to use Ma’at.')
  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer, audience, algorithms: ['RS256'], requiredClaims: ['exp', 'sub', 'iat'],
    })
    if (!allowed(payload.sub)) return failure(429, 'Please wait a minute before generating again.')
  } catch (error) {
    if (error instanceof TypeError || error.code === 'ERR_JWKS_TIMEOUT') return failure(503, 'Sign-in verification unavailable. Try again.')
    return failure(401, 'Please sign in again to use Ma’at.')
  }

  const vector = mode === 'vector'
  const system = vector ? vectorInstructions :
    `You are Ma'at, a design copywriter. Return only concise, ready-to-place plain text in the requested language. No preamble, markup or explanation. Prefer under 80 words. ${selection ? 'Rewrite the supplied text following the instruction.' : 'Write original copy following the instruction.'}`
  try {
    const response = await request(endpoint, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(48000),
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model, stream: false, max_tokens: vector ? 1900 : 512,
        chat_template_kwargs: { enable_thinking: false },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: !vector && selection ? JSON.stringify({ instruction: prompt, text: selection }) : prompt.trim() },
        ],
      }),
    })
    if (response.status === 429) return failure(429, 'NVIDIA is busy or over quota. Please retry later.')
    if ([401, 403].includes(response.status)) return failure(503, 'NVIDIA rejected the configured key or model access.')
    if (!response.ok) return failure(502, 'NVIDIA could not generate a result. Please retry.')
    const choice = (await response.json()).choices?.[0]
    const content = choice?.message?.content?.trim()
    if (!content || choice.finish_reason === 'length' || content.length > 12000) throw new Error()
    return { status: 200, body: vector ? { shapes: parseVector(content) } : { text: content } }
  } catch (error) {
    if (error.name === 'TimeoutError') return failure(504, 'Generation timed out. Try a simpler prompt.')
    return failure(502, 'No usable result from NVIDIA. Try a different prompt.')
  }
}
