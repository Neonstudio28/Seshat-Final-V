import { next, rewrite } from '@vercel/functions'

const CREATIVE_HOSTNAME = 'creative.sheshat.tech'

// Countries where Sheshat is unavailable (ISO 3166-1 alpha-2 codes)
const UNAVAILABLE_COUNTRIES = new Set([
  // Sanctioned / comprehensively embargoed
  'KP', // North Korea
  'CU', // Cuba
  'RU', // Russia
  'IR', // Iran
  // Donetsk People's Republic / Luhansk People's Republic — not separate ISO codes; covered by UA/RU
  // Additional countries requested
  'IL', // Israel
  'LB', // Lebanon
  'SY', // Syria
  'IQ', // Iraq
  'EG', // Egypt
  'PS', // Palestinian territories
  'JO', // Jordan
])

// Paths that should NOT be geo-checked
const ALLOWLIST_PATHS = new Set([
  '/unavailable',
  '/privacy',
  '/terms',
  '/contact',
  '/support',
  '/changelog',
  '/about',
  '/blog',
])

// Static asset extensions that should not trigger geo-check
const ASSET_EXTENSIONS = /\.(ico|png|jpg|jpeg|webp|svg|woff2?|css|js|map|txt|xml|json)$/i

export const config = {
  matcher: [
    '/',
    '/index.html',
    // Match all paths for geo-checking except static assets
    '/((?!.*\\.(?:ico|png|jpg|jpeg|webp|svg|woff2?|css|js|map|txt|xml|json)$).*)',
  ],
}

export default function middleware(request: Request) {
  const url = new URL(request.url)
  const hostname = (request.headers.get('host') ?? url.host).split(':')[0].toLowerCase()
  const pathname = url.pathname

  // Creative hostname rewrite (original logic)
  if (hostname === CREATIVE_HOSTNAME) {
    const destination = new URL('/creative/app/index.html', url)
    destination.search = url.search
    return rewrite(destination)
  }

  // Skip geo-check for allowlisted paths
  if (ALLOWLIST_PATHS.has(pathname) || ALLOWLIST_PATHS.has(pathname.replace(/\/$/, ''))) {
    return next()
  }

  // Skip for static assets
  if (ASSET_EXTENSIONS.test(pathname)) {
    return next()
  }

  // Skip for API routes
  if (pathname.startsWith('/api/')) {
    return next()
  }

  // Get country from Vercel geo headers
  const country = request.headers.get('x-vercel-ip-country')?.toUpperCase()
  const countryRegion = request.headers.get('x-vercel-ip-country-region')?.toUpperCase()

  // If no country header (local dev, preview, etc.), allow
  if (!country) {
    return next()
  }

  // Check if country is unavailable
  if (UNAVAILABLE_COUNTRIES.has(country)) {
    const unavailableUrl = new URL('/unavailable', request.url)
    unavailableUrl.searchParams.set('country', country)
    if (countryRegion) unavailableUrl.searchParams.set('region', countryRegion)
    return Response.redirect(unavailableUrl, 307)
  }

  return next()
}