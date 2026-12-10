import { randomUUID } from 'node:crypto'
import { mkdir, rename, rm, writeFile } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import services from '../src/data/website-services.json' with { type: 'json' }

const root = fileURLToPath(new URL('..', import.meta.url))
export const inboxDirectory = resolve(root, process.env.WEBSITE_REQUESTS_DIR || '.website-inbox')
const limit = 20 * 1024
const endpoint = '/api/website-requests'

for (const directory of ['public', 'dist']) {
  const location = relative(join(root, directory), inboxDirectory)
  if (!location || (location !== '..' && !location.startsWith(`..${sep}`))) {
    throw new Error('WEBSITE_REQUESTS_DIR must be outside public and dist.')
  }
}

function reply(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(body))
}

function validate(data) {
  const name = typeof data?.name === 'string' ? data.name.trim() : ''
  const email = typeof data?.email === 'string' ? data.email.trim() : ''
  const brief = typeof data?.brief === 'string' ? data.brief.trim() : ''
  const reference = typeof data?.reference === 'string' ? data.reference.trim() : ''
  const service = services.find(({ id }) => id === data?.service)
  if (!service || !name || name.length > 100 || email.length > 200 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || brief.length < 15 || brief.length > 3000 ||
      reference.length > 500) return

  if (reference) {
    if (!URL.canParse(reference) || !['https:', 'http:'].includes(new URL(reference).protocol)) return
  }

  return { service: service.title, name, email, brief, reference }
}

async function saveRequest(data) {
  const id = randomUUID()
  const entry = { id, receivedAt: new Date().toISOString(), ...data }
  await mkdir(inboxDirectory, { recursive: true, mode: 0o700 })
  const temporary = join(inboxDirectory, `.${id}.tmp`)
  try {
    await writeFile(temporary, JSON.stringify(entry, null, 2), { mode: 0o600, flag: 'wx' })
    await rename(temporary, join(inboxDirectory, `${id}.json`))
  } finally {
    await rm(temporary, { force: true })
  }
  return id
}

export async function websiteRequests(request, response, next) {
  if (request.url?.split('?')[0] !== endpoint) return next()
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    reply(response, 405, { error: 'Use POST to submit a request.' })
    return
  }
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    reply(response, 415, { error: 'Send the request as JSON.' })
    return
  }

  try {
    const chunks = []
    let size = 0
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
      size += chunk.length
      if (size > limit) {
        request.resume()
        reply(response, 413, { error: 'The request is too large.' })
        return
      }
      chunks.push(chunk)
    }

    let data
    try {
      data = validate(JSON.parse(Buffer.concat(chunks).toString('utf8')))
    } catch {
      reply(response, 400, { error: 'The request could not be read.' })
      return
    }
    if (!data) {
      reply(response, 400, { error: 'Check your name, email, project details and reference link.' })
      return
    }

    const id = await saveRequest(data)
    reply(response, 201, { id })
  } catch {
    if (!response.destroyed) reply(response, 500, { error: 'Your request could not be saved. Please try again.' })
  }
}
