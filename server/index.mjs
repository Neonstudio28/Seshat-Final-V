import { generateMaat } from './maat.mjs'
import { createRazorpaySubscription, RazorpayError, razorpayCheckoutStatus, verifyRazorpaySubscription } from './razorpay.mjs'
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const appRoot = normalize(fileURLToPath(new URL('..', import.meta.url)))
const dataDirectory = process.env.CLASSWORK_DATA_DIR?.trim()
  ? resolve(process.env.CLASSWORK_DATA_DIR.trim())
  : join(appRoot, 'data')
const distDirectory = join(appRoot, 'dist')
const maximumRequestBytes = 14_500_000
const usesSqlitePersistence = process.env.VERCEL !== '1' && process.env.CLASSWORK_DISABLE_SQLITE !== 'true'
let database = null
if (usesSqlitePersistence) {
  try {
    const { DatabaseSync } = await import('node:sqlite')
    mkdirSync(dataDirectory, { recursive: true })
    database = new DatabaseSync(join(dataDirectory, 'classwork.sqlite'))
    database.exec(`
      CREATE TABLE IF NOT EXISTS workspaces (
        id TEXT PRIMARY KEY,
        state_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `)
    database.exec(`
      CREATE TABLE IF NOT EXISTS worksheets (
        id TEXT PRIMARY KEY,
        state_json TEXT NOT NULL,
        summary_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `)
    try {
      database.exec('ALTER TABLE worksheets ADD COLUMN summary_json TEXT NOT NULL DEFAULT \'{}\'')
    } catch {
      // The column already exists on databases created by the current schema.
    }
    database.exec(`
      INSERT OR IGNORE INTO worksheets (id, state_json, summary_json, updated_at)
      SELECT id, state_json, '{}', updated_at FROM workspaces
    `)
  } catch (error) {
    console.warn('SQLite persistence could not be initialized; continuing without local database:', error)
    database = null
  }
}

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
}

class HttpError extends Error {
  constructor(status, code, message) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
  }
}

function securityHeaders() {
  return {
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=()',
    'cross-origin-resource-policy': 'same-origin',
  }
}

function sendJson(response, status, body) {
  response.writeHead(status, {
    ...securityHeaders(),
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(JSON.stringify(body))
}

function isLoopbackHostname(hostname) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]'
}

function normalizeHostname(value) {
  if (typeof value !== 'string' || !value.trim()) return ''
  try {
    const url = new URL(value.includes('://') ? value : `https://${value}`)
    return url.hostname.toLowerCase().replace(/\.$/, '')
  } catch {
    return ''
  }
}

// Sheshat production hosts share one deployment, so the API accepts them alongside
// Vercel's own deployment hostnames and any CLASSWORK_ALLOWED_HOSTS entries.
const SHESHAT_PRODUCTION_HOSTNAMES = [
  'sheshat.tech',
  'www.sheshat.tech',
  'app.sheshat.tech',
  'creative.sheshat.tech',
]

function configuredDeploymentHostnames() {
  return new Set([
    ...SHESHAT_PRODUCTION_HOSTNAMES,
    process.env.VERCEL_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    ...(process.env.CLASSWORK_ALLOWED_HOSTS ?? '').split(','),
  ].map(normalizeHostname).filter(Boolean))
}

function requestHostname(request) {
  const host = request.headers.host
  if (!host) return ''
  try {
    return new URL(`http://${host}`).hostname.toLowerCase().replace(/\.$/, '')
  } catch {
    return ''
  }
}

function validateApiRequest(request) {
  const hostname = requestHostname(request)
  const isVercelHost = process.env.VERCEL === '1' && (hostname.endsWith('.vercel.app') || hostname === 'vercel.app')
  const allowedDeploymentHost = isVercelHost || configuredDeploymentHostnames().has(hostname)
  if (!isLoopbackHostname(hostname) && !allowedDeploymentHost) {
    throw new HttpError(403, 'LOCAL_API_ONLY', 'The Classwork API does not accept this host.')
  }

  if (request.headers['sec-fetch-site'] === 'cross-site') {
    throw new HttpError(403, 'CROSS_ORIGIN_REQUEST', 'Cross-origin API requests are not allowed.')
  }

  const origin = request.headers.origin
  if (origin) {
    let originHostname = ''
    try {
      originHostname = new URL(origin).hostname.toLowerCase().replace(/\.$/, '')
    } catch {
      throw new HttpError(403, 'CROSS_ORIGIN_REQUEST', 'Cross-origin API requests are not allowed.')
    }
    if (
      (!isLoopbackHostname(hostname) && originHostname !== hostname) ||
      (isLoopbackHostname(hostname) && !isLoopbackHostname(originHostname))
    ) {
      throw new HttpError(403, 'CROSS_ORIGIN_REQUEST', 'Cross-origin API requests are not allowed.')
    }
  }

  if (['POST', 'PUT', 'PATCH'].includes(request.method ?? '')) {
    const contentType = request.headers['content-type'] ?? ''
    if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
      throw new HttpError(415, 'JSON_REQUIRED', 'API mutation requests must use application/json.')
    }
  }
}

const generatedQuestionSchema = {
  type: 'object',
  properties: {
    type: {
      type: 'string',
      enum: ['multiple-choice', 'short-answer', 'extended-response'],
    },
    prompt: { type: 'string' },
    options: {
      type: 'array',
      items: { type: 'string' },
    },
    standardIds: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['type', 'prompt', 'options', 'standardIds'],
}

const worksheetSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    subtitle: { type: 'string' },
    sourceEvidence: {
      type: 'array',
      items: { type: 'string' },
    },
    questions: {
      type: 'array',
      items: generatedQuestionSchema,
    },
  },
  required: ['title', 'subtitle', 'sourceEvidence', 'questions'],
}

function geminiBaseUrl() {
  const configured = process.env.CLASSWORK_GEMINI_API_BASE?.trim()
  return (configured || 'https://generativelanguage.googleapis.com').replace(/\/+$/, '')
}

function generationConfiguration() {
  const enabled = process.env.CLASSWORK_AI_ENABLED === 'true'
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  return {
    enabled,
    configured: enabled && Boolean(apiKey),
    apiKey,
    model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.7-flash',
  }
}

function cleanString(value, maximum) {
  return typeof value === 'string' ? value.trim().slice(0, maximum) : ''
}

function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function readConstraintInput(value, grade) {
  const constraints = isRecord(value) ? value : {}
  const rawMix = isRecord(constraints.questionMix) ? constraints.questionMix : {}
  const timeLimit = Number(constraints.timeLimit)
  const readingLevel = Number(constraints.readingLevel)
  const questionMix = {
    'multiple-choice': Number(rawMix['multiple-choice']),
    'short-answer': Number(rawMix['short-answer']),
    'extended-response': Number(rawMix['extended-response']),
  }
  const mixValues = Object.values(questionMix)
  const mixTotal = mixValues.reduce((sum, item) => sum + item, 0)
  const standards = Array.isArray(constraints.standards)
    ? Array.from(new Set(constraints.standards.map((id) => cleanString(id, 80)).filter(Boolean))).slice(0, 12)
    : []
  return {
    valid:
      Number.isFinite(timeLimit) && timeLimit >= 5 && timeLimit <= 45 &&
      Number.isFinite(readingLevel) && readingLevel >= 1 && readingLevel <= 12 &&
      mixValues.every((item) => Number.isFinite(item) && item >= 0 && item <= 1) &&
      Math.abs(mixTotal - 1) <= 0.02,
    timeLimit: Number.isFinite(timeLimit) ? timeLimit : 15,
    readingLevel: Number.isFinite(readingLevel) ? readingLevel : grade,
    questionMix,
    standards,
  }
}

function boundedModelTimeout(value, fallback, maximum) {
  const requested = Number(value)
  return Number.isFinite(requested)
    ? Math.max(8_000, Math.min(maximum, Math.round(requested)))
    : fallback
}

function parseInlineImage(value) {
  const match = typeof value === 'string'
    ? value.match(/^data:(image\/(?:png|jpe?g|webp|heic|heif|gif|avif));base64,([A-Za-z0-9+/=\s]+)$/i)
    : null
  if (!match) {
    throw new Error('The uploaded image is not a supported inline image data URL.')
  }
  const data = match[2].replace(/\s/g, '')
  if (Math.ceil(data.length * 0.75) > 10_000_000) {
    throw new Error('The uploaded image is too large for image analysis.')
  }
  return { mimeType: match[1].toLowerCase(), data }
}

function classifyGeminiFailure(status, payload) {
  const upstreamMessage = typeof payload?.error?.message === 'string'
    ? payload.error.message.trim().slice(0, 300)
    : ''
  const reasons = Array.isArray(payload?.error?.details)
    ? payload.error.details.map((detail) => (typeof detail?.reason === 'string' ? detail.reason : '')).filter(Boolean)
    : []
  const signal = `${upstreamMessage} ${payload?.error?.status ?? ''} ${reasons.join(' ')}`.toLowerCase()
  const error = new Error(upstreamMessage || `AI generation returned HTTP ${status}.`)
  error.status = status
  if (
    status === 401 ||
    status === 403 ||
    /api key not valid|api_key_invalid|api key expired|invalid api key|api key is invalid|permission denied/.test(signal)
  ) {
    error.code = 'MODEL_AUTH_FAILED'
    error.clientMessage = 'AI generation is not configured correctly on this server.'
    error.retryable = false
  } else if (
    status === 404 ||
    (status === 400 && /model.*not found|not found.*model|not supported for generatecontent/.test(signal))
  ) {
    error.code = 'MODEL_NOT_AVAILABLE'
    error.clientMessage = 'The configured AI model is unavailable.'
    error.modelMissing = true
    error.retryable = false
  } else if (status === 429) {
    error.code = 'MODEL_RATE_LIMITED'
    error.clientMessage = 'AI generation quota is temporarily unavailable.'
    error.retryable = true
  } else if (status >= 500) {
    error.code = 'MODEL_REQUEST_FAILED'
    error.clientMessage = 'AI generation is temporarily unavailable.'
    error.retryable = true
  } else {
    error.code = 'MODEL_GENERATION_FAILED'
    error.clientMessage = 'AI generation rejected the request.'
    error.retryable = false
  }
  return error
}

const GEMINI_HEALTH_CACHE_MS = 60_000
let geminiHealthCache = { key: '', expiresAt: 0, result: null }
let geminiHealthProbe = { key: '', promise: null }

async function probeGeminiConfiguration(configuration) {
  if (!configuration.enabled) {
    return {
      status: 'disabled',
      configured: false,
      available: false,
      message: 'AI generation is turned off on this server.',
    }
  }
  if (!configuration.apiKey) {
    return {
      status: 'missing_key',
      configured: false,
      available: false,
      message: 'The AI provider API key is not set on this server.',
    }
  }
  const key = `${configuration.model}\u0000${configuration.apiKey}`
  if (geminiHealthCache.key === key && geminiHealthCache.expiresAt > Date.now()) {
    return geminiHealthCache.result
  }
  if (geminiHealthProbe.key === key && geminiHealthProbe.promise) {
    return geminiHealthProbe.promise
  }
  const promise = (async () => {
    let result
    try {
      const response = await fetch(
        `${geminiBaseUrl()}/v1beta/models/${encodeURIComponent(configuration.model)}`,
        {
          headers: { 'x-goog-api-key': configuration.apiKey },
          signal: AbortSignal.timeout(4_000),
        },
      )
      if (response.ok) {
        result = {
          status: 'ready',
          configured: true,
          available: true,
          message: 'AI provider key verified.',
        }
      } else {
        const payload = await response.json().catch(() => ({}))
        const failure = classifyGeminiFailure(response.status, payload)
        if (failure.code === 'MODEL_AUTH_FAILED') {
          result = {
            status: 'invalid_key',
            configured: false,
            available: false,
            message: 'The AI provider rejected the configured API key.',
          }
        } else if (failure.modelMissing) {
          result = {
            status: 'model_unavailable',
            configured: false,
            available: false,
            message: 'The configured AI model is unavailable.',
          }
        } else if (failure.code === 'MODEL_RATE_LIMITED') {
          result = {
            status: 'rate_limited',
            configured: true,
            available: false,
            message: 'The AI provider rate limit was reached.',
          }
        } else {
          result = {
            status: 'unverified',
            configured: true,
            available: false,
            message: 'AI provider health could not be verified.',
          }
        }
      }
    } catch {
      result = {
        status: 'unverified',
        configured: true,
        available: false,
        message: 'AI provider health could not be verified.',
      }
    }
    geminiHealthCache = { key, expiresAt: Date.now() + GEMINI_HEALTH_CACHE_MS, result }
    return result
  })()
  geminiHealthProbe = { key, promise }
  try {
    return await promise
  } finally {
    if (geminiHealthProbe.key === key && geminiHealthProbe.promise === promise) {
      geminiHealthProbe = { key: '', promise: null }
    }
  }
}

async function geminiGenerateOnce({ apiKey, model, instructions, input, image, images, schema, maxOutputTokens, timeoutMs }) {
  const parts = []
  const allImages = Array.isArray(images) && images.length > 0 ? images : (image ? [image] : [])
  for (const img of allImages) {
    parts.push({ inlineData: img })
  }
  parts.push({ text: input })
  const response = await fetch(
    `${geminiBaseUrl()}/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instructions }] },
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: schema,
          maxOutputTokens,
          thinkingConfig: { thinkingBudget: 1024 },
        },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    },
  )
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw classifyGeminiFailure(response.status, payload)
  }
  const text = payload?.candidates?.[0]?.content?.parts
    ?.map((part) => part?.text || '')
    .join('')
    .trim()
  if (!text) throw new Error('The model did not return a complete response.')
  return { text, model }
}

const FALLBACK_MODELS = ['gemini-3.7-flash', 'gemini-3.6-flash', 'gemini-3.5-flash']

async function geminiGenerate({ apiKey, model, instructions, input, image, images, schema, maxOutputTokens, timeoutMs = 60_000 }) {
  const modelsToTry = [model, ...FALLBACK_MODELS.filter(m => m !== model)]
  let lastError
  for (const tryModel of modelsToTry) {
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt > 0) {
        // exponential backoff: 2s, 4s
        await new Promise(resolve => setTimeout(resolve, 2000 * attempt))
      }
      try {
        const result = await geminiGenerateOnce({ apiKey, model: tryModel, instructions, input, image, images, schema, maxOutputTokens, timeoutMs })
        if (tryModel !== model) console.log(`Gemini fallback succeeded with model: ${tryModel}`)
        return result
      } catch (error) {
        lastError = error
        // A rejected API key fails identically for every model and retry.
        if (error?.code === 'MODEL_AUTH_FAILED') throw error
        // A missing model should move on to the next fallback model without retries.
        if (error?.modelMissing) {
          console.warn(`Gemini model ${tryModel} is unavailable: ${error.message}`)
          break
        }
        const isRetryable = error?.retryable === true || (
          error?.retryable === undefined && (
            error.status === 429 ||
            error.status >= 500 ||
            error.name === 'TimeoutError' ||
            error.name === 'AbortError' ||
            (error instanceof TypeError && error.message.includes('fetch'))
          )
        )
        if (!isRetryable) throw error
        console.warn(`Gemini attempt ${attempt + 1} with ${tryModel} failed: ${error.message}`)
      }
    }
  }
  throw lastError
}

function validateGeneratedQuestion(question, index, inputInstruction, allowedStandards, id) {
  const normalizedInstruction = inputInstruction.trim().toLowerCase()
  const prompt = cleanString(question?.prompt, 900)
  const type = question?.type
  const options = Array.isArray(question?.options)
    ? question.options.map((option) => cleanString(option, 220)).filter(Boolean).slice(0, 6)
    : []
  const allowed = new Set(allowedStandards)
  const standardIds = Array.isArray(question?.standardIds)
    ? question.standardIds
        .map((standardId) => cleanString(standardId, 80))
        .filter((standardId) => standardId && allowed.has(standardId))
    : []
  const leakedInstruction = normalizedInstruction && prompt.toLowerCase().includes(normalizedInstruction)
  const malformed =
    !['multiple-choice', 'short-answer', 'extended-response'].includes(type) ||
    prompt.length < 8 ||
    leakedInstruction ||
    (/^\s*(create|generate|make|swap|replace)\b.*\bquestion\b/i.test(prompt)) ||
    (type === 'multiple-choice' && options.length < 2)
  if (malformed) {
    throw new Error(`The model returned invalid content for Question ${index + 1}; no changes were committed.`)
  }
  return {
    id,
    type,
    prompt,
    ...(type === 'multiple-choice' ? { options } : {}),
    standardIds,
  }
}

function validateGeneratedWorksheet(candidate, inputInstruction = '', allowedStandards = [], requireEvidence = false) {
  if (!candidate || typeof candidate !== 'object' || !Array.isArray(candidate.questions)) {
    throw new Error('The model returned a malformed worksheet.')
  }
  if (candidate.questions.length !== 6) {
    throw new Error('The model did not return exactly six questions.')
  }
  const generatedAt = Date.now().toString(36)
  const sourceEvidence = Array.isArray(candidate.sourceEvidence)
    ? candidate.sourceEvidence
        .map((item) => cleanString(item, 300))
        .filter(Boolean)
        .slice(0, 12)
    : []
  if (requireEvidence && sourceEvidence.length === 0) {
    throw new Error('The model did not extract visible evidence from the uploaded image.')
  }
  const questions = candidate.questions.map((question, index) =>
    validateGeneratedQuestion(
      question,
      index,
      inputInstruction,
      allowedStandards,
      `q-ai-${generatedAt}-${index + 1}`,
    ),
  )
  return {
    worksheet: {
      title: cleanString(candidate.title, 100) || 'Source-Based Practice',
      subtitle: cleanString(candidate.subtitle, 180) || 'Source-grounded worksheet',
      questions,
      updatedAt: new Date().toISOString(),
    },
    sourceEvidence,
  }
}

async function handleGenerate(request, response) {
  if (request.method !== 'POST') {
    sendJson(response, 405, { error: 'Method not allowed.' })
    return
  }
  const body = await readJson(request)
  if (!isRecord(body)) {
    sendJson(response, 400, { code: 'INVALID_GENERATION_INPUT', error: 'Request body must be an object.' })
    return
  }
  const configuration = generationConfiguration()
  if (!configuration.configured) {
    sendJson(response, 503, {
      code: 'MODEL_NOT_CONFIGURED',
      error: 'AI generation is not configured on this server.',
    })
    return
  }
  const profile = isRecord(body.profile) ? body.profile : {}
  const source = isRecord(body.source) ? body.source : {}
  const grade = Math.max(1, Math.min(12, Math.round(Number(profile.grade))))
  const subject = cleanString(profile.subject, 80)
  const topic = cleanString(profile.topic, 120)
  const files = Array.isArray(source.files) ? source.files.filter(isRecord).slice(0, 5) : []
  const imageFiles = files.filter((f) => f.kind === 'image' && typeof f.content === 'string')
  const isImageSource = source.kind === 'image' || imageFiles.length > 0
  const images = []
  try {
    if (imageFiles.length > 0) {
      for (const imgFile of imageFiles) {
        images.push(parseInlineImage(imgFile.content))
      }
    } else if (isImageSource && source.content) {
      images.push(parseInlineImage(source.content))
    }
  } catch (error) {
    sendJson(response, 400, {
      code: 'INVALID_GENERATION_INPUT',
      error: error instanceof Error ? error.message : 'The uploaded image could not be read.',
    })
    return
  }
  let sourceText = cleanString(isImageSource ? source.extractedText : source.content, 12_000)
  if (files.length > 0) {
    const textPieces = files.map((f) => cleanString(f.kind === 'text' ? f.content : f.extractedText, 6_000)).filter(Boolean)
    if (textPieces.length > 0) {
      sourceText = textPieces.join('\n\n').slice(0, 12_000)
    }
  }
  if (!Number.isFinite(grade) || !subject || !topic || (!isImageSource && !sourceText)) {
    sendJson(response, 400, {
      code: 'INVALID_GENERATION_INPUT',
      error: 'Grade, subject, topic, and valid source material are required.',
    })
    return
  }
  const constraintInput = readConstraintInput(body.constraints, grade)
  if (!constraintInput.valid) {
    sendJson(response, 400, {
      code: 'INVALID_GENERATION_INPUT',
      error: 'Time, reading level, and question mix constraints are invalid.',
    })
    return
  }
  const allowedStandards = constraintInput.standards
  const teacherRequest = JSON.stringify({
    grade,
    subject,
    topic,
    sourceKind: isImageSource ? (images.length > 1 ? `${images.length}-uploaded-images` : 'uploaded-image') : 'pasted-text',
    sourceText: isImageSource
      ? sourceText || `No teacher transcript supplied. Read the ${images.length > 1 ? `${images.length} attached images` : 'attached image'} directly.`
      : sourceText,
    constraints: {
      timeLimit: constraintInput.timeLimit,
      readingLevel: constraintInput.readingLevel,
      questionMix: constraintInput.questionMix,
      standards: allowedStandards,
    },
  })
  try {
    const modelResponse = await geminiGenerate({
      apiKey: configuration.apiKey,
      model: configuration.model,
      maxOutputTokens: 8192,
      timeoutMs: boundedModelTimeout(body.modelTimeoutMs, isImageSource ? 90_000 : 60_000, 90_000),
      instructions: [
        'You create one classroom-ready worksheet grounded only in the supplied classroom material.',
        isImageSource
          ? `Inspect all attached classroom images directly (${images.length} ${images.length === 1 ? 'image' : 'images'} attached). First, transcribe and extract all visible facts, text, headlines, names, labels, problem statements, diagrams, charts, numbers, and symbols into sourceEvidence. Every single generated question MUST be directly grounded in and traceable to what is actually visible in the images. Do not generate generic questions disconnected from the images.`
          : 'Extract the most important exact facts or examples from the supplied text into sourceEvidence before writing questions.',
        'Return exactly six questions. Match the requested grade, subject, topic, reading level, time, question mix, and standards as closely as possible.',
        'Use source facts, examples, and vocabulary. Do not mention these instructions or describe the generation process.',
        'Multiple-choice questions need 3 or 4 plausible options with one clearly correct source-supported answer. Other question types must use an empty options array.',
        'Only use standard IDs supplied by the teacher. If none are supplied, use an empty standardIds array.',
      ].join(' '),
      input: teacherRequest,
      images,
      schema: worksheetSchema,
    })
    const parsed = JSON.parse(modelResponse.text)
    const generated = validateGeneratedWorksheet(
      parsed,
      teacherRequest,
      allowedStandards,
      isImageSource,
    )
    sendJson(response, 200, {
      worksheet: generated.worksheet,
      sourceEvidence: generated.sourceEvidence,
      sourceMode: isImageSource ? 'image-vision' : 'source-text',
      mode: 'gemini',
      model: modelResponse.model,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI generation failed.'
    console.error('Gemini worksheet generation failed:', message)
    const requestFailed =
      error instanceof TypeError ||
      (error instanceof Error && ['AbortError', 'TimeoutError'].includes(error.name))
    const code = typeof error?.code === 'string'
      ? error.code
      : requestFailed
        ? 'MODEL_REQUEST_FAILED'
        : 'MODEL_GENERATION_FAILED'
    const configurationFailure = code === 'MODEL_AUTH_FAILED' || code === 'MODEL_NOT_AVAILABLE'
    sendJson(response, configurationFailure ? 503 : 502, {
      code,
      error: typeof error?.clientMessage === 'string' ? error.clientMessage : message,
    })
  }
}

async function handleSwap(request, response) {
  if (request.method !== 'POST') {
    sendJson(response, 405, { error: 'Method not allowed.' })
    return
  }
  const body = await readJson(request)
  if (!isRecord(body)) {
    sendJson(response, 400, { code: 'INVALID_GENERATION_INPUT', error: 'Request body must be an object.' })
    return
  }
  const configuration = generationConfiguration()
  if (!configuration.configured) {
    sendJson(response, 503, {
      code: 'MODEL_NOT_CONFIGURED',
      error: 'AI generation is not configured on this server.',
    })
    return
  }
  const profile = isRecord(body.profile) ? body.profile : {}
  const source = isRecord(body.source) ? body.source : {}
  const currentQuestion = isRecord(body.question) ? body.question : {}
  const reason = cleanString(body.reason, 400)
  const files = Array.isArray(source.files) ? source.files.filter(isRecord).slice(0, 5) : []
  const imageFiles = files.filter((f) => f.kind === 'image' && typeof f.content === 'string')
  const isImageSource = source.kind === 'image' || imageFiles.length > 0
  const images = []
  try {
    if (imageFiles.length > 0) {
      for (const imgFile of imageFiles) {
        images.push(parseInlineImage(imgFile.content))
      }
    } else if (isImageSource && source.content) {
      images.push(parseInlineImage(source.content))
    }
  } catch (error) {
    sendJson(response, 400, {
      code: 'INVALID_GENERATION_INPUT',
      error: error instanceof Error ? error.message : 'The uploaded image could not be read.',
    })
    return
  }
  let sourceText = cleanString(isImageSource ? source.extractedText : source.content, 12_000)
  if (files.length > 0) {
    const textPieces = files.map((f) => cleanString(f.kind === 'text' ? f.content : f.extractedText, 6_000)).filter(Boolean)
    if (textPieces.length > 0) {
      sourceText = textPieces.join('\n\n').slice(0, 12_000)
    }
  }
  const rawConstraints = isRecord(body.constraints) ? body.constraints : {}
  const allowedStandards = Array.isArray(rawConstraints.standards)
    ? Array.from(new Set(rawConstraints.standards.map((id) => cleanString(id, 80)).filter(Boolean))).slice(0, 12)
    : []
  const grade = Number(profile.grade)
  const subject = cleanString(profile.subject, 80)
  const topic = cleanString(profile.topic, 120)
  if (
    !Number.isInteger(grade) || grade < 1 || grade > 12 ||
    !subject || !topic ||
    (!isImageSource && !sourceText) ||
    !reason ||
    !cleanString(currentQuestion.id, 120) ||
    !['multiple-choice', 'short-answer', 'extended-response'].includes(currentQuestion.type) ||
    !cleanString(currentQuestion.prompt, 900)
  ) {
    sendJson(response, 400, {
      code: 'INVALID_GENERATION_INPUT',
      error: 'Source material, question id, and teacher revision note are required.',
    })
    return
  }
  const teacherRequest = JSON.stringify({
    grade,
    subject,
    topic,
    sourceKind: isImageSource ? (images.length > 1 ? `${images.length}-uploaded-images` : 'uploaded-image') : 'pasted-text',
    sourceText: isImageSource
      ? sourceText || `Read the ${images.length > 1 ? `${images.length} attached images` : 'attached image'} directly.`
      : sourceText,
    teacherRevisionNote: reason,
    questionToReplace: {
      type: currentQuestion.type,
      prompt: cleanString(currentQuestion.prompt, 900),
      options: Array.isArray(currentQuestion.options)
        ? currentQuestion.options.map((option) => cleanString(option, 220)).filter(Boolean)
        : [],
      standardIds: Array.isArray(currentQuestion.standardIds)
        ? currentQuestion.standardIds.map((id) => cleanString(id, 80)).filter(Boolean)
        : [],
    },
    allowedStandards,
  })
  try {
    const modelResponse = await geminiGenerate({
      apiKey: configuration.apiKey,
      model: configuration.model,
      maxOutputTokens: 4096,
      timeoutMs: boundedModelTimeout(body.modelTimeoutMs, isImageSource ? 60_000 : 45_000, 90_000),
      instructions: [
        'Create one classroom-ready replacement question grounded in the supplied source and teacher revision note.',
        isImageSource
          ? 'Inspect the attached classroom image directly and use its exact visible text, data, labels, problems, numbers, or diagrams.'
          : 'Use exact evidence from the supplied classroom text.',
        'Preserve the original question type. Return the question itself, never the teacher instruction or a description of what to create.',
        'For multiple choice, provide 3 or 4 matching options with one clearly correct answer. For other types, return an empty options array.',
        'Only use an allowed standard ID. If none fit or none are allowed, use an empty standardIds array.',
      ].join(' '),
      input: teacherRequest,
      images,
      schema: generatedQuestionSchema,
    })
    const parsed = JSON.parse(modelResponse.text)
    const question = validateGeneratedQuestion(
      parsed,
      0,
      reason,
      allowedStandards,
      cleanString(currentQuestion.id, 120),
    )
    if (question.type !== currentQuestion.type) {
      throw new Error('The model changed the question type; no changes were committed.')
    }
    sendJson(response, 200, {
      question,
      mode: 'gemini',
      model: modelResponse.model,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI replacement generation failed.'
    console.error('Gemini question replacement failed:', message)
    const requestFailed =
      error instanceof TypeError ||
      (error instanceof Error && ['AbortError', 'TimeoutError'].includes(error.name))
    const code = typeof error?.code === 'string'
      ? error.code
      : requestFailed
        ? 'MODEL_REQUEST_FAILED'
        : 'MODEL_GENERATION_FAILED'
    const configurationFailure = code === 'MODEL_AUTH_FAILED' || code === 'MODEL_NOT_AVAILABLE'
    sendJson(response, configurationFailure ? 503 : 502, {
      code,
      error: typeof error?.clientMessage === 'string' ? error.clientMessage : message,
    })
  }
}

async function readJson(request) {
  if (request.body !== undefined) {
    if (typeof request.body === 'string') {
      try {
        return JSON.parse(request.body)
      } catch {
        throw new HttpError(400, 'INVALID_JSON', 'Request body must contain valid JSON.')
      }
    }
    if (isRecord(request.body) || Array.isArray(request.body)) {
      return request.body
    }
  }
  const declaredLength = Number(request.headers['content-length'])
  if (Number.isFinite(declaredLength) && declaredLength > maximumRequestBytes) {
    throw new HttpError(413, 'REQUEST_TOO_LARGE', 'Request body is too large.')
  }
  const chunks = []
  let bytes = 0
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    bytes += buffer.byteLength
    if (bytes > maximumRequestBytes) {
      throw new HttpError(413, 'REQUEST_TOO_LARGE', 'Request body is too large.')
    }
    chunks.push(buffer)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
  } catch {
    throw new HttpError(400, 'INVALID_JSON', 'Request body must contain valid JSON.')
  }
}

async function handleWorkspace(request, response, id) {
  if (!database) {
    sendJson(response, 503, {
      code: 'PERSISTENCE_UNAVAILABLE',
      error: 'Server persistence is unavailable in this deployment.',
    })
    return
  }

  if (request.method === 'GET') {
    const row = database.prepare(
      'SELECT state_json, updated_at FROM workspaces WHERE id = ?',
    ).get(id)
    sendJson(response, 200, {
      workspace: row ? JSON.parse(row.state_json) : null,
      updatedAt: row?.updated_at ?? null,
    })
    return
  }

  if (request.method === 'PUT') {
    const body = await readJson(request)
    if (!isRecord(body) || !isRecord(body.workspace)) {
      sendJson(response, 400, { error: 'workspace must be an object.' })
      return
    }
    const updatedAt = new Date().toISOString()
    database.prepare(`
      INSERT INTO workspaces (id, state_json, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        state_json = excluded.state_json,
        updated_at = excluded.updated_at
    `).run(id, JSON.stringify(body.workspace), updatedAt)
    sendJson(response, 200, { saved: true, updatedAt })
    return
  }

  if (request.method === 'DELETE') {
    database.prepare('DELETE FROM workspaces WHERE id = ?').run(id)
    sendJson(response, 200, { deleted: true })
    return
  }

  sendJson(response, 405, { error: 'Method not allowed.' })
}

function serveFile(response, requestedPath) {
  const relativePath = requestedPath === '/' ? 'index.html' : requestedPath.slice(1)
  const resolved = normalize(join(distDirectory, relativePath))
  const staysInsideDist = resolved === distDirectory || resolved.startsWith(`${distDirectory}/`)
  const safePath = staysInsideDist && existsSync(resolved) && statSync(resolved).isFile()
    ? resolved
    : join(distDirectory, 'index.html')
  response.writeHead(200, {
    ...securityHeaders(),
    'content-type': contentTypes[extname(safePath)] ?? 'application/octet-stream',
    'cache-control': safePath.endsWith('index.html') ? 'no-cache' : 'public, max-age=31536000, immutable',
  })
  createReadStream(safePath).pipe(response)
}

export async function handleRequest(request, response) {
  try {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1')
    const rawPath = url.pathname
    const normalizedApiPath = rawPath.startsWith('/api/')
      ? rawPath
      : `/api${rawPath.startsWith('/') ? '' : '/'}${rawPath}`
    const isApiRequest = rawPath.startsWith('/api/') || (process.env.VERCEL === '1' && (
      ['/api/maat', '/api/generate', '/api/swap', '/api/health', '/api/payments/status', '/api/payments/subscriptions', '/api/payments/verify'].includes(normalizedApiPath) ||
      /^\/api\/workspaces\/[a-f0-9-]{20,64}$/i.test(normalizedApiPath)
    ))

    if (isApiRequest) {
      validateApiRequest(request)
      const workspaceMatch = normalizedApiPath.match(/^\/api\/workspaces\/([a-f0-9-]{20,64})$/i)
      if (workspaceMatch) {
        await handleWorkspace(request, response, workspaceMatch[1])
        return
      }
      if (normalizedApiPath === '/api/maat') {
        if (request.method !== 'POST') throw new HttpError(405, 'METHOD_NOT_ALLOWED', 'Use POST.')
        const result = await generateMaat(request.headers.authorization, await readJson(request))
        sendJson(response, result.status, result.body)
        return
      }
      if (normalizedApiPath === '/api/generate') {
        await handleGenerate(request, response)
        return
      }
      if (normalizedApiPath === '/api/swap') {
        await handleSwap(request, response)
        return
      }
      if (normalizedApiPath === '/api/payments/status') {
        if (request.method !== 'GET') throw new HttpError(405, 'METHOD_NOT_ALLOWED', 'Use GET.')
        sendJson(response, 200, { ready: razorpayCheckoutStatus(), currency: 'USD' })
        return
      }
      if (normalizedApiPath === '/api/payments/subscriptions') {
        if (request.method !== 'POST') throw new HttpError(405, 'METHOD_NOT_ALLOWED', 'Use POST.')
        try {
          sendJson(response, 201, await createRazorpaySubscription(await readJson(request)))
        } catch (error) {
          if (!(error instanceof RazorpayError)) throw error
          sendJson(response, error.status, { code: error.code, error: error.message })
        }
        return
      }
      if (normalizedApiPath === '/api/payments/verify') {
        if (request.method !== 'POST') throw new HttpError(405, 'METHOD_NOT_ALLOWED', 'Use POST.')
        try {
          sendJson(response, 200, verifyRazorpaySubscription(await readJson(request)))
        } catch (error) {
          if (!(error instanceof RazorpayError)) throw error
          sendJson(response, error.status, { code: error.code, error: error.message })
        }
        return
      }
      if (normalizedApiPath === '/api/health') {
        const configuration = generationConfiguration()
        const probe = await probeGeminiConfiguration(configuration)
        sendJson(response, 200, {
          ok: true,
          database: database ? 'sqlite' : 'browser',
          aiEnabled: configuration.enabled,
          aiConfigured: probe.configured,
          aiAvailable: probe.available,
          aiStatus: probe.status,
          aiMessage: probe.message,
          model: probe.configured ? configuration.model : null,
        })
        return
      }
      sendJson(response, 404, { code: 'API_NOT_FOUND', error: 'API route not found.' })
      return
    }
    serveFile(response, rawPath)
  } catch (error) {
    if (error instanceof HttpError) {
      sendJson(response, error.status, { code: error.code, error: error.message })
      return
    }
    console.error('Unexpected Classwork server error:', error)
    sendJson(response, 500, { code: 'INTERNAL_ERROR', error: 'Unexpected server error.' })
  }
}

if (process.env.VERCEL !== '1') {
  const server = createServer(handleRequest)
  const port = Number(process.env.CLASSWORK_PORT || 8787)
  server.listen(port, '127.0.0.1', () => {
    const address = server.address()
    const listeningPort = typeof address === 'object' && address ? address.port : port
    console.log(`Classwork server ready at http://127.0.0.1:${listeningPort}`)
  })

  server.requestTimeout = 120_000
  server.headersTimeout = 15_000
  server.keepAliveTimeout = 10_000
}
