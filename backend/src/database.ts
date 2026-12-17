import { createPool } from 'mysql2/promise'

export const database = createPool({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 3306),
  socketPath: process.env.DB_SOCKET_PATH || undefined,
  user: process.env.DB_USER ?? 'sozla',
  password: process.env.DB_PASSWORD ?? 'sozla',
  database: process.env.DB_NAME ?? 'sozla',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
})
