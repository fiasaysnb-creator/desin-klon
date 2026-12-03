import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ASET_ROOT = path.resolve(__dirname, 'aset')

const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}

function createAsetMiddleware() {
  return (req, res, next) => {
    const rawUrl = req.url?.split('?')[0]
    if (!rawUrl || !rawUrl.startsWith('/aset/')) return next()

    const relPath = decodeURIComponent(rawUrl.slice('/aset/'.length))
    const targetPath = path.resolve(ASET_ROOT, relPath)
    if (!targetPath.startsWith(ASET_ROOT + path.sep)) {
      res.statusCode = 403
      res.end('Forbidden')
      return
    }

    fs.stat(targetPath, (err, stats) => {
      if (err || !stats.isFile()) return next()
      const ext = path.extname(targetPath).toLowerCase()
      res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream')
      res.setHeader('Cache-Control', 'public, max-age=3600')
      fs.createReadStream(targetPath).pipe(res)
    })
  }
}

function serveAsetPlugin() {
  return {
    name: 'serve-local-aset',
    configureServer(server) {
      server.middlewares.use(createAsetMiddleware())
    },
    configurePreviewServer(server) {
      server.middlewares.use(createAsetMiddleware())
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), serveAsetPlugin()],
})
