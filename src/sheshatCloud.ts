export const SHESHAT_SUPABASE_URL = 'https://mtimqkxoowlawnhdyvmc.supabase.co'
export const SHESHAT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_D6nitkBkUJIoKt3ioWPUwA__eB8zzHT'
export const SHESHAT_ASSET_BUCKET = 'sheshat-assets'

type AuthProvider = 'supabase' | 'auth0'

export interface SheshatAuthState {
  status: 'loading' | 'signed-out' | 'signed-in'
  userId: string
  email: string
  provider: '' | AuthProvider
  error: string
}

type SupabaseClient = any
type SupabaseSession = any

const AUTH_PROVIDER_KEY = 'sheshat.authProvider.v1'

const initialAuthState: SheshatAuthState = {
  status: 'loading',
  userId: '',
  email: '',
  provider: '',
  error: '',
}

let supabaseClient: SupabaseClient = null
let auth0Client: SupabaseClient = null
let activeClient: SupabaseClient = null
let supabaseClientPromise: Promise<SupabaseClient> | null = null
let initializePromise: Promise<SheshatAuthState> | null = null
let activeProvider: '' | AuthProvider = ''
let currentUser: any = null
let auth0Error = ''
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

function storedProvider(): '' | AuthProvider {
  try {
    const value = window.localStorage.getItem(AUTH_PROVIDER_KEY)
    return value === 'auth0' || value === 'supabase' ? value : ''
  } catch {
    return ''
  }
}

function rememberProvider(provider: '' | AuthProvider) {
  activeProvider = provider
  try {
    if (provider) window.localStorage.setItem(AUTH_PROVIDER_KEY, provider)
    else window.localStorage.removeItem(AUTH_PROVIDER_KEY)
  } catch {
    // Local storage can be unavailable in restrictive browser modes.
  }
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
}

async function getNativeSupabaseClient(): Promise<SupabaseClient> {
  if (supabaseClient) return supabaseClient
  if (!supabaseClientPromise) {
    supabaseClientPromise = loadSupabaseBundle().then(() => {
      if (supabaseClient) return supabaseClient
      supabaseClient = (window as any).supabase.createClient(SHESHAT_SUPABASE_URL, SHESHAT_SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: window.location.pathname !== '/auth0/callback',
        },
      })
      return supabaseClient
    })
  }
  return supabaseClientPromise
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
  if (activeProvider === 'auth0' && auth0Configured()) {
    activeClient = await getAuth0DataClient()
    return activeClient
  }
  activeClient = await getNativeSupabaseClient()
  return activeClient
}

async function getAuth0User() {
  await loadAuth0Bundle()
  if (!auth0Configured()) return null
  try {
    const auth0User = await (window as any).SheshatAuth0.getUser()
    if (auth0User) auth0Error = ''
    return auth0User
  } catch (error) {
    console.warn('Auth0 session unavailable', error)
    auth0Error = error instanceof Error ? error.message : 'Auth0 sign-in could not be restored.'
    return null
  }
}

async function activateAuth0() {
  const auth0User = await getAuth0User()
  if (!auth0User) return false
  rememberProvider('auth0')
  currentUser = auth0User
  activeClient = await getAuth0DataClient()
  emitAuthState(authStateFromUser(auth0User, 'auth0'))
  return true
}

function activateSupabase(session: SupabaseSession) {
  rememberProvider('supabase')
  currentUser = session?.user || null
  activeClient = supabaseClient
  emitAuthState(authStateFromUser(currentUser, 'supabase'))
  return Boolean(currentUser)
}

function clearSignedInState(error = '') {
  rememberProvider('')
  currentUser = null
  activeClient = supabaseClient
  emitAuthState({ status: 'signed-out', userId: '', email: '', provider: '', error })
}

export async function initializeSheshatAuth() {
  if (initializePromise) return initializePromise
  initializePromise = (async () => {
    try {
      const supabase = await getNativeSupabaseClient()
      const { data, error } = await supabase.auth.getSession()
      const supabaseSession = data.session || null
      const preferred = storedProvider()
      let activated = false

      if (preferred === 'auth0') activated = await activateAuth0()
      if (!activated && preferred === 'supabase' && supabaseSession) activated = activateSupabase(supabaseSession)
      if (!activated && supabaseSession) activated = activateSupabase(supabaseSession)
      if (!activated) activated = await activateAuth0()
      if (!activated) clearSignedInState(error?.message || auth0Error)

      supabase.auth.onAuthStateChange((_event: string, session: SupabaseSession) => {
        if (activeProvider === 'auth0') return
        if (session) activateSupabase(session)
        else clearSignedInState()
      })
    } catch (error) {
      clearSignedInState(error instanceof Error ? error.message : 'Cloud authentication could not be initialized.')
    }
    return authState
  })()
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

export async function sendSheshatMagicLink(email: string) {
  const supabase = await getNativeSupabaseClient()
  const result = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${window.location.origin}/home`,
      shouldCreateUser: true,
    },
  })
  if (!result.error) rememberProvider('supabase')
  return result
}

export async function signInWithAuth0() {
  await loadAuth0Bundle()
  if (!auth0Configured()) throw new Error('Auth0 is not configured for Sheshat yet.')
  rememberProvider('auth0')
  return (window as any).SheshatAuth0.login()
}

export function isSheshatAuth0Configured() {
  return auth0Configured()
}

export async function signOutSheshat() {
  if (activeProvider === 'auth0') {
    await loadAuth0Bundle()
    clearSignedInState()
    return (window as any).SheshatAuth0.logout()
  }
  const supabase = await getNativeSupabaseClient()
  const result = await supabase.auth.signOut()
  clearSignedInState()
  return result
}

export async function getSheshatUser() {
  if (activeProvider === 'auth0') return getAuth0User()
  if (currentUser) return currentUser
  const supabase = await getNativeSupabaseClient()
  const { data } = await supabase.auth.getSession()
  currentUser = data.session?.user || null
  return currentUser
}
