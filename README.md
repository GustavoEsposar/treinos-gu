# treinos-gu

## Como rodar

Requisitos: Node.js 24 e Docker com Compose.

```sh
npm install
docker compose --env-file .env.development up -d
npm run dev
```

Para rodar os testes (`npm test`), o banco precisa estar no ar.

As credenciais do banco local estão no `.env.development`, que é versionado: não coloque
segredos reais nele. Para sobrescrever algum valor no app, use `.env.development.local`,
que o git ignora.

## Conexão com o banco

O app usa a `DATABASE_URL` quando ela existe. Sem ela, usa `POSTGRES_USER`, `POSTGRES_PASSWORD`,
`POSTGRES_DB` e, opcionalmente, `POSTGRES_HOST` e `POSTGRES_PORT`.

Fora da máquina local a conexão usa SSL e valida o certificado. Para desligar, acrescente
`?sslmode=disable` à `DATABASE_URL`.
