import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { websiteRequests } from './website-requests.mjs'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const port = Number(process.env.PORT || 4173)
const host = process.env.HOST || '127.0.0.1'
const contentTypes = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
}

async function serve(request, response) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }

  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
  } catch {
    response.writeHead(400).end()
    return
  }
  const extension = extname(pathname).toLowerCase()
  const asset = resolve(dist, extension ? `.${pathname}` : 'index.html')
  const location = relative(dist, asset)
  if (location === '..' || location.startsWith(`..${sep}`) || !contentTypes[extname(asset)]) {
    response.writeHead(404).end()
    return
  }

  try {
    const content = await readFile(asset)
    response.writeHead(200, {
      'Content-Type': contentTypes[extname(asset)],
      'Content-Length': content.length,
      'X-Content-Type-Options': 'nosniff',
    })
    response.end(request.method === 'HEAD' ? undefined : content)
  } catch {
    response.writeHead(404).end()
  }
}

await readFile(resolve(dist, 'index.html')).catch(() => {
  throw new Error('Run npm run build before starting the portfolio.')
})
createServer((request, response) => {
  void websiteRequests(request, response, () => serve(request, response))
}).listen(port, host, () => console.log(`Portfolio available at http://${host}:${port}/`))
