import { createHmac, timingSafeEqual } from 'node:crypto'

const checkoutPlans = {
  educator: {
    monthly: { name: 'Sheshat Educator Monthly', amount: 400, period: 'monthly', count: 1200 },
    yearly: { name: 'Sheshat Educator Annual', amount: 3840, period: 'yearly', count: 100 },
  },
  scholar: {
    monthly: { name: 'Sheshat Scholar Monthly', amount: 2000, period: 'monthly', count: 1200 },
    yearly: { name: 'Sheshat Scholar Annual', amount: 19200, period: 'yearly', count: 100 },
  },
  school: {
    yearly: { name: 'Sheshat School Unlimited Annual', amount: 400000, period: 'yearly', count: 100 },
  },
}

const cachedPlanIds = new Map()
const tokenLifetimeSeconds = 30 * 60

export class RazorpayError extends Error {
  constructor(status, code, message) {
    super(message)
    this.name = 'RazorpayError'
    this.status = status
    this.code = code
  }
}

function credentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim()
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim()
  if (!keyId || !keySecret) {
    throw new RazorpayError(503, 'PAYMENTS_NOT_CONFIGURED', 'Razorpay checkout is not configured yet.')
  }
  return { keyId, keySecret }
}

export function razorpayCheckoutStatus() {
  return Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim())
}

async function razorpayRequest(path, method, keyId, keySecret, payload) {
  let response
  try {
    response = await fetch(`https://api.razorpay.com/v1${path}`, {
      method,
      headers: {
        authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
        'content-type': 'application/json',
      },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    throw new RazorpayError(502, 'RAZORPAY_UNAVAILABLE', 'Razorpay could not be reached. Please try again.')
  }
  if (!response.ok) {
    throw new RazorpayError(502, 'RAZORPAY_REQUEST_FAILED', 'Razorpay could not start checkout. Please try again.')
  }
  try {
    return await response.json()
  } catch {
    throw new RazorpayError(502, 'RAZORPAY_BAD_RESPONSE', 'Razorpay returned an unexpected response.')
  }
}

async function createOrReusePlan(plan, keyId, keySecret) {
  const cacheKey = `${plan.name}:${plan.amount}`
  let pending = cachedPlanIds.get(cacheKey)
  if (!pending) {
    pending = razorpayRequest('/plans', 'POST', keyId, keySecret, {
      period: plan.period,
      interval: 1,
      item: {
        name: plan.name,
        amount: plan.amount,
        currency: 'USD',
        description: `${plan.name}, billed ${plan.period}`,
      },
      notes: { product: 'sheshat-pricing' },
    }).then((result) => {
      if (typeof result.id !== 'string' || !result.id) {
        throw new RazorpayError(502, 'RAZORPAY_BAD_RESPONSE', 'Razorpay did not return a billing plan.')
      }
      return result.id
    })
    cachedPlanIds.set(cacheKey, pending)
  }
  try {
    return await pending
  } catch (error) {
    cachedPlanIds.delete(cacheKey)
    throw error
  }
}

function makeCheckoutToken(subscriptionId, tier, period, secret) {
  const payload = Buffer.from(JSON.stringify({
    subscriptionId,
    tier,
    period,
    createdAt: Math.floor(Date.now() / 1000),
  })).toString('base64url')
  const signature = createHmac('sha256', secret).update(payload).digest('base64url')
  return `${payload}.${signature}`
}

function readCheckoutToken(token, secret) {
  if (typeof token !== 'string' || token.length > 2048) {
    throw new RazorpayError(400, 'INVALID_CHECKOUT_TOKEN', 'The checkout session has expired. Please try again.')
  }
  const [payload, suppliedSignature, extra] = token.split('.')
  if (!payload || !suppliedSignature || extra !== undefined) {
    throw new RazorpayError(400, 'INVALID_CHECKOUT_TOKEN', 'The checkout session has expired. Please try again.')
  }
  const expectedSignature = createHmac('sha256', secret).update(payload).digest()
  let actualSignature
  try {
    actualSignature = Buffer.from(suppliedSignature, 'base64url')
  } catch {
    throw new RazorpayError(400, 'INVALID_CHECKOUT_TOKEN', 'The checkout session has expired. Please try again.')
  }
  if (actualSignature.length !== expectedSignature.length || !timingSafeEqual(actualSignature, expectedSignature)) {
    throw new RazorpayError(400, 'INVALID_CHECKOUT_TOKEN', 'The checkout session has expired. Please try again.')
  }
  let data
  try {
    data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
  } catch {
    throw new RazorpayError(400, 'INVALID_CHECKOUT_TOKEN', 'The checkout session has expired. Please try again.')
  }
  const age = Math.floor(Date.now() / 1000) - data.createdAt
  if (!Number.isInteger(data.createdAt) || age < 0 || age > tokenLifetimeSeconds || typeof data.subscriptionId !== 'string') {
    throw new RazorpayError(400, 'INVALID_CHECKOUT_TOKEN', 'The checkout session has expired. Please try again.')
  }
  return data
}

export async function createRazorpaySubscription(input) {
  const { keyId, keySecret } = credentials()
  const tier = typeof input?.tier === 'string' ? input.tier : ''
  const period = typeof input?.period === 'string' ? input.period : ''
  const plan = checkoutPlans[tier]?.[period]
  if (!plan) throw new RazorpayError(400, 'INVALID_PLAN', 'Select an available Sheshat plan and billing period.')

  const planId = await createOrReusePlan(plan, keyId, keySecret)
  const subscription = await razorpayRequest('/subscriptions', 'POST', keyId, keySecret, {
    plan_id: planId,
    total_count: plan.count,
    customer_notify: true,
    notes: { product: 'sheshat-pricing', tier, billing_period: period },
  })
  if (typeof subscription.id !== 'string' || !subscription.id) {
    throw new RazorpayError(502, 'RAZORPAY_BAD_RESPONSE', 'Razorpay did not return a subscription.')
  }
  return {
    keyId,
    subscriptionId: subscription.id,
    checkoutToken: makeCheckoutToken(subscription.id, tier, period, keySecret),
  }
}

export function verifyRazorpaySubscription(input) {
  const { keySecret } = credentials()
  const data = readCheckoutToken(input?.checkoutToken, keySecret)
  const paymentId = typeof input?.razorpay_payment_id === 'string' ? input.razorpay_payment_id : ''
  const subscriptionId = typeof input?.razorpay_subscription_id === 'string' ? input.razorpay_subscription_id : ''
  const signature = typeof input?.razorpay_signature === 'string' ? input.razorpay_signature : ''
  if (subscriptionId !== data.subscriptionId || !/^[A-Za-z0-9_]{6,100}$/.test(paymentId) || !/^[a-f0-9]{64}$/i.test(signature)) {
    throw new RazorpayError(400, 'INVALID_PAYMENT_SIGNATURE', 'Razorpay returned an invalid payment confirmation.')
  }
  const expected = createHmac('sha256', keySecret)
    .update(`${paymentId}|${data.subscriptionId}`)
    .digest()
  const actual = Buffer.from(signature, 'hex')
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    throw new RazorpayError(400, 'PAYMENT_VERIFICATION_FAILED', 'The Razorpay payment could not be verified.')
  }
  return { verified: true, tier: data.tier, period: data.period }
}
