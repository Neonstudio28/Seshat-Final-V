export const SHESHAT_SUPABASE_URL = 'https://mtimqkxoowlawnhdyvmc.supabase.co'
export const SHESHAT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_D6nitkBkUJIoKt3ioWPUwA__eB8zzHT'
export const SHESHAT_ASSET_BUCKET = 'sheshat-assets'

type AuthProvider = 'auth0'

export interface SheshatAuthState {
  status: 'loading' | 'signed-out' | 'signed-in'
  userId: string
  email: string
  provider: '' | AuthProvider
  error: string
}

type SupabaseClient = any
const initialAuthState: SheshatAuthState = {
  status: 'loading',
  userId: '',
  email: '',
  provider: '',
  error: '',
}

let auth0Client: SupabaseClient = null
let initializePromise: Promise<SheshatAuthState> | null = null
let auth0SessionWatcherAttached = false
let authState = { ...initialAuthState }
const authListeners = new Set<(state: SheshatAuthState) => void>()

function emitAuthState(next: SheshatAuthState) {
  authState = next
  authListeners.forEach((listener) => listener(authState))
}

function authStateFromUser(user: any, provider: AuthProvider, error = ''): SheshatAuthState {
  return user
    ? {
        status: 'signed-in',
        userId: String(user.id || ''),
        email: String(user.email || 'Signed in'),
        provider,
        error,
      }
    : { status: 'signed-out', userId: '', email: '', provider: '', error }
}

function loadScriptOnce(src: string, attribute: string, isReady: () => boolean, failure: string) {
  return new Promise<void>((resolve, reject) => {
    if (isReady()) {
      resolve()
      return
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[${attribute}]`)
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error(failure)), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.setAttribute(attribute, 'true')
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(failure))
    document.head.appendChild(script)
  })
}

function loadSupabaseBundle() {
  return loadScriptOnce(
    '/creative/app/vendor/supabase.js',
    'data-sheshat-supabase',
    () => Boolean((window as any).supabase),
    'The Supabase client could not be loaded.',
  )
}

async function loadAuth0Bundle() {
  await loadScriptOnce(
    '/creative/app/vendor/auth0-spa-js.js',
    'data-sheshat-auth0',
    () => Boolean((window as any).auth0),
    'The Auth0 client could not be loaded.',
  )
  await loadScriptOnce(
    '/creative/app/sheshat-auth0.js',
    'data-sheshat-auth0-helper',
    () => Boolean((window as any).SheshatAuth0),
    'The Auth0 Sheshat integration could not be loaded.',
  )
  attachAuth0SessionWatcher()
}

function attachAuth0SessionWatcher() {
  if (auth0SessionWatcherAttached) return
  const helper = (window as any).SheshatAuth0
  if (!helper?.subscribe) return
  auth0SessionWatcherAttached = true
  helper.subscribe(() => {
    // Auth0 tokens were cleared because another Sheshat surface or tab signed out.
    if (authState.status === 'signed-in') void restoreSession()
  })
}

function auth0Configured() {
  return Boolean((window as any).SheshatAuth0?.isConfigured?.())
}

async function getAuth0DataClient() {
  if (auth0Client) return auth0Client
  await loadSupabaseBundle()
  await loadAuth0Bundle()
  auth0Client = (window as any).supabase.createClient(SHESHAT_SUPABASE_URL, SHESHAT_SUPABASE_PUBLISHABLE_KEY, {
    accessToken: async () => (window as any).SheshatAuth0.getIdToken(),
  })
  return auth0Client
}

export async function getSheshatSupabaseClient(): Promise<SupabaseClient> {
  if (!authState.userId) throw new Error('Sign in to access worksheets.')
  return getAuth0DataClient()
}

async function restoreSession() {
  try {
    const user = await getSheshatUser()
    if (user) await getAuth0DataClient()
    emitAuthState(authStateFromUser(user, 'auth0'))
  } catch (error) {
    emitAuthState(authStateFromUser(null, 'auth0', error instanceof Error ? error.message : 'Could not restore sign-in.'))
  }
  return authState
}

export function initializeSheshatAuth() {
  initializePromise ??= restoreSession()
  return initializePromise
}

export function getSheshatAuthState() {
  return authState
}

export function subscribeSheshatAuth(listener: (state: SheshatAuthState) => void) {
  authListeners.add(listener)
  listener(authState)
  return () => { authListeners.delete(listener) }
}

export async function signInWithAuth0() {
  await loadAuth0Bundle()
  if (!auth0Configured()) throw new Error('Auth0 is not configured for Sheshat yet.')
  return (window as any).SheshatAuth0.login()
}

export async function signOutSheshat() {
  await loadAuth0Bundle()
  // Auth0 returns to the allowlisted app root URL. Avoid immediately logging back in.
  sessionStorage.setItem('sheshat.logout', '1')
  try {
    await (window as any).SheshatAuth0.logout()
  } catch (error) {
    sessionStorage.removeItem('sheshat.logout')
    throw error
  }
}

export async function getSheshatUser() {
  await loadAuth0Bundle()
  if (!auth0Configured()) throw new Error('Auth0 is not configured for Sheshat.')
  return (window as any).SheshatAuth0.getUser()
}
