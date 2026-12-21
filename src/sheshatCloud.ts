export const SHESHAT_SUPABASE_URL = 'https://mtimqkxoowlawnhdyvmc.supabase.co'
export const SHESHAT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_D6nitkBkUJIoKt3ioWPUwA__eB8zzHT'
export const SHESHAT_ASSET_BUCKET = 'sheshat-assets'

export interface SheshatAuthState {
  status: 'loading' | 'signed-out' | 'signed-in'
  userId: string
  email: string
  error: string
}

type SupabaseClient = any
type SupabaseSession = any

const initialAuthState: SheshatAuthState = {
  status: 'loading',
  userId: '',
  email: '',
  error: '',
}

let client: SupabaseClient = null
let clientPromise: Promise<SupabaseClient> | null = null
let authState = { ...initialAuthState }
let initialized = false
const authListeners = new Set<(state: SheshatAuthState) => void>()

function emitAuthState(next: SheshatAuthState) {
  authState = next
  authListeners.forEach((listener) => listener(authState))
}

function authStateFromSession(session: SupabaseSession, error = ''): SheshatAuthState {
  const user = session?.user
  return user
    ? {
        status: 'signed-in',
        userId: String(user.id || ''),
        email: String(user.email || 'Signed in'),
        error,
      }
    : { status: 'signed-out', userId: '', email: '', error }
}

function loadSupabaseBundle() {
  return new Promise<void>((resolve, reject) => {
    if ((window as any).supabase) {
      resolve()
      return
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-sheshat-supabase]')
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('The Supabase client could not be loaded.')), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = '/creative/app/vendor/supabase.js'
    script.async = true
    script.dataset.sheshatSupabase = 'true'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('The Supabase client could not be loaded.'))
    document.head.appendChild(script)
  })
}

export async function getSheshatSupabaseClient(): Promise<SupabaseClient> {
  if (client) return client
  if (!clientPromise) {
    clientPromise = loadSupabaseBundle().then(() => {
      if (client) return client
      client = (window as any).supabase.createClient(SHESHAT_SUPABASE_URL, SHESHAT_SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
      return client
    })
  }
  return clientPromise
}

export async function initializeSheshatAuth() {
  if (initialized) return authState
  initialized = true
  try {
    const supabase = await getSheshatSupabaseClient()
    const { data, error } = await supabase.auth.getSession()
    emitAuthState(authStateFromSession(data.session, error?.message || ''))
    supabase.auth.onAuthStateChange((_event: string, session: SupabaseSession) => {
      emitAuthState(authStateFromSession(session))
    })
  } catch (error) {
    emitAuthState({
      status: 'signed-out',
      userId: '',
      email: '',
      error: error instanceof Error ? error.message : 'Cloud authentication could not be initialized.',
    })
  }
  return authState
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
  const supabase = await getSheshatSupabaseClient()
  return supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${window.location.origin}/home`,
      shouldCreateUser: true,
    },
  })
}

export async function signOutSheshat() {
  const supabase = await getSheshatSupabaseClient()
  return supabase.auth.signOut()
}

export async function getSheshatUser() {
  const supabase = await getSheshatSupabaseClient()
  const { data } = await supabase.auth.getSession()
  return data.session?.user || null
}
