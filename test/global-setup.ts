import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer, type AddressInfo } from 'node:net'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  export interface ProvidedContext {
    baseUrl: string
  }
}

// chama o Next direto pelo Node, sem npm no meio, para o sinal de desligar chegar ao servidor
const next = 'node_modules/next/dist/bin/next'
// o Vitest define NODE_ENV=test, mas build e start precisam rodar como em produção
const env: NodeJS.ProcessEnv = { ...process.env, NODE_ENV: 'production' }

export async function freePort() {
  const server = createServer().listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address() as AddressInfo
  server.close()
  await once(server, 'close')
  return port
}

export default async function setup(project: TestProject) {
  execFileSync(process.execPath, [next, 'build'], { stdio: 'inherit', env })

  const port = await freePort()
  const baseUrl = `http://127.0.0.1:${port}`
  const server = spawn(
    process.execPath,
    [next, 'start', '--hostname', '127.0.0.1', '--port', String(port)],
    { stdio: 'inherit', env },
  )

  async function teardown() {
    if (server.exitCode !== null || server.signalCode !== null) return
    const exited = once(server, 'exit')
    server.kill()
    await exited
  }

  const deadline = Date.now() + 30_000
  while (server.exitCode === null && Date.now() < deadline) {
    try {
      await fetch(baseUrl, { signal: AbortSignal.timeout(2_000) })
      project.provide('baseUrl', baseUrl)
      return teardown
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200))
    }
  }

  await teardown()
  throw new Error(`O servidor não respondeu em ${baseUrl}`)
}
