import { Client } from 'pg'
import { afterAll, beforeAll, expect, inject, test } from 'vitest'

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

test('GET /api/v1/status responde (sem expect, de propósito)', async () => {
  await fetch(url)
})
