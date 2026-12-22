import { next, rewrite } from '@vercel/functions'

const CREATIVE_HOSTNAME = 'creative.sheshat.tech'

// Only the root (and its explicit index) collide with dist/index.html, which
// Vercel serves from the filesystem before vercel.json rewrites are evaluated.
export const config = {
  matcher: ['/', '/index.html'],
}

export default function middleware(request: Request) {
  const url = new URL(request.url)
  const hostname = (request.headers.get('host') ?? url.host).split(':')[0].toLowerCase()
  if (hostname !== CREATIVE_HOSTNAME) return next()

  const destination = new URL('/creative/app/index.html', url)
  destination.search = url.search
  return rewrite(destination)
}
