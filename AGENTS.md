# treinos-gu

## Visão

Plataforma completa de gerenciamento de treinos de musculação — para qualquer usuário, não apenas o Gustavo. O objetivo final é um sistema multiusuário onde personal trainers possam montar e gerenciar ciclos de treino para seus alunos, e onde os alunos acompanhem sua evolução de forma autônoma.

A evolução será gradual e orientada a planejamento: cada etapa é discutida e desenhada antes de ser implementada.

## Funcionalidades core

- Navegação entre treinos do ciclo por abas
- Modo treino: iniciar sessão e marcar exercícios como concluídos
- Cronograma: visualização e controle de progresso semanal do ciclo

## API

- `GET /api/v1/status` — data e hora atual, versão do banco, máximo de conexões e conexões abertas

## Testes

- **Toda rota precisa de um teste E2E**, que acessa o servidor e o banco de verdade, sem mocks
- Os testes ficam em `test/` e rodam com `npm test`, com o banco local no ar

## Stack

- **Next.js 16.2.12** com App Router (migrado do HTML estático)
- **React 19** — apenas como camada de rendering; sem estado R
- **Vanilla JS** em `public/app.js` — toda a lógica de DOM e os dados (`TREINOS`, `FASES`, `TITULOS`)
- **CSS** em `app/globals.css` — mobile-first, max-width 480px
- **PostgreSQL 19** via Docker Compose, acessado com `pg`
- Fonte: Nunito Sans (via `next/font`, servida pelo próprio site)

## Estrutura de arquivos relevantes

```
app/
  layout.tsx      # <html>, <head>, importa globals.css e fonte
  page.tsx        # HTML estático + <Script src="/app.js" strategy="afterInteractive">
  globals.css     # todo o CSS do app
  api/v1/         # rotas da API
lib/
  database.ts     # conexão com o PostgreSQL
test/             # testes E2E (Vitest)
public/
  app.js          # dados (TREINOS) + lógica vanilla JS
  thumbs/         # miniaturas dos exercícios; nome = hash do conteúdo (cache imutável)
```
