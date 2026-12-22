export const LANDING_ORIGIN = 'https://sheshat.tech'
export const LANDING_ORIGINS = [LANDING_ORIGIN, 'https://www.sheshat.tech'] as const
export const APP_ORIGIN = 'https://app.sheshat.tech'
export const CREATIVE_ORIGIN = 'https://creative.sheshat.tech'

export type SiteSurface = 'landing' | 'app' | 'creative' | 'legacy'

function currentHostname(): string {
  return typeof window === 'undefined' ? '' : window.location.hostname.toLowerCase()
}

export function siteSurface(): SiteSurface {
  const hostname = currentHostname()
  if (hostname === 'sheshat.tech' || hostname === 'www.sheshat.tech') return 'landing'
  if (hostname === 'app.sheshat.tech') return 'app'
  if (hostname === 'creative.sheshat.tech') return 'creative'
  return 'legacy'
}

export function isSplitProductionHost(): boolean {
  return siteSurface() !== 'legacy'
}

/** Landing/marketing links; localhost stays single-origin. Vercel hosts redirect to sheshat.tech via vercel.json. */
export function landingUrl(path = '/'): string {
  if (!path.startsWith('/')) return path
  return isSplitProductionHost() ? `${LANDING_ORIGIN}${path}` : path
}

/** Worksheet dashboard path: root on the app subdomain, /home on legacy single-origin hosts. */
export function appHomePath(): string {
  return isSplitProductionHost() ? '/' : '/home'
}

/** Worksheet app links; production always resolves to app.sheshat.tech with the dashboard at root. */
export function appUrl(path = '/'): string {
  if (!path.startsWith('/')) return path
  const split = isSplitProductionHost()
  let normalized = path
  if (split && (normalized === '/home' || normalized.startsWith('/home?') || normalized.startsWith('/home#'))) {
    normalized = `/${normalized.slice('/home'.length)}`
  } else if (!split && (normalized === '/' || normalized.startsWith('/?') || normalized.startsWith('/#'))) {
    normalized = `/home${normalized.slice(1)}`
  }
  return split ? `${APP_ORIGIN}${normalized}` : normalized
}

/** Creative studio links; production serves the studio from creative.sheshat.tech root. */
export function creativeUrl(path = '/'): string {
  if (!path.startsWith('/')) return path
  if (isSplitProductionHost()) return `${CREATIVE_ORIGIN}${path}`
  return `/creative/app${path === '/' ? '/' : path}`
}

/** Origin the embedded marketing demo iframe posts from. */
export function demoWorkspaceOrigin(): string {
  return isSplitProductionHost() ? APP_ORIGIN : window.location.origin
}

/** Origins allowed to send demo instructions to the embedded worksheet workspace. */
export function demoParentOrigins(): string[] {
  if (!isSplitProductionHost()) return [window.location.origin]
  return Array.from(new Set([...LANDING_ORIGINS, window.location.origin]))
}
