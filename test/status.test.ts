import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { Client } from 'pg'
import { afterAll, beforeAll, expect, inject, test, vi } from 'vitest'
import { freePort } from './global-setup'

const url = `${inject('baseUrl')}/api/v1/status`
const client = new Client({ connectionString: process.env.DATABASE_URL })

beforeAll(() => client.connect())
afterAll(() => client.end())

test('GET /api/v1/status retorna a data atual e os dados do banco', async () => {
  const before = Date.now()
  const response = await fetch(url)
  const after = Date.now()

  expect(response.status).toBe(200)
  const body = await response.json()

  const updatedAt = Date.parse(body.updated_at)
  expect(new Date(updatedAt).toISOString()).toBe(body.updated_at)
  expect(updatedAt).toBeGreaterThanOrEqual(before)
  expect(updatedAt).toBeLessThanOrEqual(after)

  const { rows } = await client.query('SHOW server_version')
  expect(body.database.version).toBe(rows[0].server_version.split(' ')[0])

  const max = await client.query('SHOW max_connections')
  expect(body.database.max_connections).toBe(Number(max.rows[0].max_connections))

  // ao menos a conexão deste teste e a do próprio servidor
  expect(body.database.open_connections).toBeGreaterThanOrEqual(2)
  expect(body.database.open_connections).toBeLessThanOrEqual(body.database.max_connections)
})

test('com a DATABASE_URL inválida, responde 503 sem registrar o valor no log', async () => {
  const port = await freePort()
  // outro servidor, sobre o mesmo build, com a URL colada entre aspas
  const server = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)],
    {
      env: {
        ...process.env,
        NODE_ENV: 'production',
        DATABASE_URL: '"postgresql://usuario:senha-secreta@host/banco"',
      },
    },
  )
  let log = ''
  server.stdout.on('data', (chunk) => (log += chunk))
  server.stderr.on('data', (chunk) => (log += chunk))

  try {
    const response = await vi.waitFor(() => fetch(`http://127.0.0.1:${port}/api/v1/status`), {
      timeout: 20_000,
      interval: 200,
    })
    expect(response.status).toBe(503)
    await vi.waitFor(() => expect(log).toContain('A DATABASE_URL não é uma URL válida'))
    expect(log).not.toContain('senha-secreta')
  } finally {
    const exited = once(server, 'exit')
    server.kill()
    await exited
  }
}, 30_000)
