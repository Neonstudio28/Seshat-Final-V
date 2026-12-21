import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const action = require('../auth0/actions/sheshat-post-login.cjs')
const CLIENT_ID = 'Zu1mt9Esj0A1pjQaN9FGfaHdTP58wK04'
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function claimsFor(user, clientId = CLIENT_ID) {
  const claims = new Map()
  const api = {
    idToken: {
      setCustomClaim(key, value) { claims.set(key, value) },
    },
    user: {
      setAppMetadata() { throw new Error('Owner IDs must not depend on a login-time metadata write') },
    },
  }
  await action.onExecutePostLogin({ client: { client_id: clientId }, user }, api)
  return claims
}

test('Auth0 action injects the authenticated role and a stable UUID owner', async () => {
  const user = { user_id: 'auth0|example-user', app_metadata: {} }
  const first = await claimsFor(user)
  const second = await claimsFor(user)
  assert.equal(first.get('role'), 'authenticated')
  assert.match(first.get('sheshat_user_id'), UUID_RE)
  assert.equal(first.get('sheshat_user_id'), second.get('sheshat_user_id'))
  assert.equal(first.get('https://seshatwebmcp.vercel.app/user_id'), first.get('sheshat_user_id'))
})

test('Auth0 action derives different owners and honors server metadata linking', async () => {
  const first = await claimsFor({ user_id: 'auth0|one', app_metadata: {} })
  const second = await claimsFor({ user_id: 'auth0|two', app_metadata: {} })
  assert.notEqual(first.get('sheshat_user_id'), second.get('sheshat_user_id'))
  const linked = await claimsFor({
    user_id: 'auth0|linked',
    app_metadata: { sheshat_user_id: '11111111-2222-4333-8444-555555555555' },
  })
  assert.equal(linked.get('sheshat_user_id'), '11111111-2222-4333-8444-555555555555')
})

test('Auth0 action does not affect other applications in the tenant', async () => {
  const claims = await claimsFor({ user_id: 'auth0|example-user', app_metadata: {} }, 'other-client')
  assert.equal(claims.size, 0)
})
