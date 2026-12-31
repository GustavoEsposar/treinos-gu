import { expect, inject, test } from 'vitest'

const baseUrl = inject('baseUrl')

test('a home retorna 200', async () => {
  const response = await fetch(`${baseUrl}/`)
  expect(response.status).toBe(200)
})

test('um endereço que não existe retorna 404', async () => {
  const response = await fetch(`${baseUrl}/nao-existe`)
  expect(response.status).toBe(404)
})
