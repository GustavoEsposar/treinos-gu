import { query } from '@/lib/database'

// o status é sempre calculado na hora da requisição, nunca no build
export const dynamic = 'force-dynamic'

type DatabaseStatus = {
  version: string
  max_connections: number
  open_connections: number
}

export async function GET() {
  const updatedAt = new Date().toISOString()

  try {
    // pg_stat_database é legível por qualquer usuário e conta as conexões de todos os bancos
    const [database] = await query<DatabaseStatus>(`
      SELECT
        split_part(current_setting('server_version'), ' ', 1) AS version,
        current_setting('max_connections')::int AS max_connections,
        (SELECT sum(numbackends)::int FROM pg_stat_database) AS open_connections
    `)

    return Response.json({ updated_at: updatedAt, database })
  } catch (error) {
    console.error('Não foi possível consultar o banco', error)
    return Response.json(
      { updated_at: updatedAt, error: 'Banco de dados indisponível' },
      { status: 503 },
    )
  }
}
