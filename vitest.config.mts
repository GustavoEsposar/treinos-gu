import { defineConfig } from 'vitest/config'

// build, servidor e testes usam o mesmo banco local; variáveis já definidas têm prioridade
process.loadEnvFile('.env.development')

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    globalSetup: './test/global-setup.ts',
  },
})
