import { Pool, type QueryResultRow } from 'pg'

let pool: Pool | undefined

function getPool() {
  if (pool) return pool

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error('A variável DATABASE_URL não está definida')

  pool = new Pool({ connectionString, connectionTimeoutMillis: 5_000 })
  // sem este listener, a queda de uma conexão ociosa derruba o processo
  pool.on('error', (error) => console.error('Erro em conexão ociosa do banco', error))
  return pool
}

export async function query<Row extends QueryResultRow>(sql: string) {
  const { rows } = await getPool().query<Row>(sql)
  return rows
}
