import { Pool, type PoolConfig, type QueryResultRow } from 'pg'

let pool: Pool | undefined

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]', '::1']

// o erro original do `new URL` traz o valor inteiro, com a senha, e iria parar no log
function parseDatabaseUrl(value: string) {
  try {
    return new URL(value)
  } catch {
    throw new Error('A DATABASE_URL não é uma URL válida (confira aspas e espaços sobrando)')
  }
}

// fora da máquina local a conexão usa SSL e valida o certificado do servidor
function getConnectionConfig(): PoolConfig {
  const { DATABASE_URL, POSTGRES_HOST, POSTGRES_PORT } = process.env
  const { POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB } = process.env

  if (DATABASE_URL) {
    const url = parseDatabaseUrl(DATABASE_URL)
    const sslMode = url.searchParams.get('sslmode')
    // o pg já trata estes modos como verify-full e avisa que isso vai mudar
    const isAlias = ['prefer', 'require', 'verify-ca'].includes(sslMode ?? '')
    if (isAlias || (!sslMode && !LOCAL_HOSTS.includes(url.hostname))) {
      url.searchParams.set('sslmode', 'verify-full')
    }
    return { connectionString: url.toString() }
  }

  if (!POSTGRES_USER || !POSTGRES_PASSWORD || !POSTGRES_DB) {
    throw new Error('Defina DATABASE_URL ou POSTGRES_USER, POSTGRES_PASSWORD e POSTGRES_DB')
  }

  const host = POSTGRES_HOST || '127.0.0.1'
  return {
    host,
    port: Number(POSTGRES_PORT || 5432),
    user: POSTGRES_USER,
    password: POSTGRES_PASSWORD,
    database: POSTGRES_DB,
    ssl: !LOCAL_HOSTS.includes(host),
  }
}

function getPool() {
  if (pool) return pool

  pool = new Pool({ ...getConnectionConfig(), connectionTimeoutMillis: 5_000 })
  // sem este listener, a queda de uma conexão ociosa derruba o processo
  pool.on('error', (error) => console.error('Erro em conexão ociosa do banco', error))
  return pool
}

export async function query<Row extends QueryResultRow>(sql: string) {
  const { rows } = await getPool().query<Row>(sql)
  return rows
}
