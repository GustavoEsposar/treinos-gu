# treinos-gu

## Como rodar

Requisitos: Node.js 24 e Docker com Compose.

```sh
npm install
docker compose --env-file .env.development up -d
npm run dev
```

As credenciais do banco local estão no `.env.development`, que é versionado: não coloque
segredos reais nele. Para sobrescrever algum valor no app, use `.env.development.local`,
que o git ignora.
