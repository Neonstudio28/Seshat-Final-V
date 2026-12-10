import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function serveMomentAssets(): Plugin {
  const publicRoot = resolve(process.cwd(), 'public')
  const types: Record<string, string> = {
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
  }
  return {
    name: 'serve-moment-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/assets/moments/')) {
          next()
          return
        }
        let file: string
        try {
          const pathname = decodeURIComponent(req.url.split('?')[0])
          file = resolve(publicRoot, `.${pathname}`)
        } catch {
          next()
          return
        }
        if (!file.startsWith(`${publicRoot}${sep}`) || !existsSync(file) || !statSync(file).isFile()) {
          next()
          return
        }
        res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream')
        createReadStream(file).pipe(res)
      })
    },
  }
}

function serveCreativeIndex(): Plugin {
  return {
    name: 'serve-creative-index',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/creative/app') {
          res.statusCode = 302
          res.setHeader('Location', '/creative/app/')
          res.end()
          return
        }
        if (req.url === '/creative/app/') req.url = '/creative/app/index.html'
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), serveMomentAssets(), serveCreativeIndex(), react()],
  resolve: {
    alias: {
      '@': resolve(process.cwd(), 'src'),
    },
  },
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8787',
    },
  },
})
