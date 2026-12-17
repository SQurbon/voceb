import 'dotenv/config'
import { readdir, readFile } from 'node:fs/promises'
import type { RowDataPacket } from 'mysql2'
import { database } from '../database.js'

async function migrate() {
  try {
    const connection = await database.getConnection()
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          version VARCHAR(255) NOT NULL PRIMARY KEY,
          applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB
          DEFAULT CHARACTER SET=utf8mb4
          COLLATE=utf8mb4_0900_ai_ci
      `)

      const [appliedRows] = await connection.query<Array<RowDataPacket & { version: string }>>(
        'SELECT version FROM schema_migrations',
      )
      const appliedVersions = new Set(appliedRows.map((row) => row.version))
      const migrationDirectory = new URL('../../migrations/', import.meta.url)
      const migrationFiles = (await readdir(migrationDirectory))
        .filter((file) => file.endsWith('.sql'))
        .sort()

      for (const file of migrationFiles) {
        if (appliedVersions.has(file)) {
          console.log(`Migratsiya avval bajarilgan: ${file}`)
          continue
        }

        const sql = await readFile(new URL(file, migrationDirectory), 'utf8')
        if (file === '008_move_units_to_elementary.sql') {
          await connection.query('RENAME TABLE beginner_unit_words TO elementary_unit_words')
          const moveWords = sql.replaceAll('beginner_unit_words', 'elementary_unit_words')
          await connection.query(moveWords)
        } else {
          await connection.query(sql)
        }
        await connection.execute(
          'INSERT INTO schema_migrations (version) VALUES (?)',
          [file],
        )
        console.log(`Migratsiya bajarildi: ${file}`)
      }
    } finally {
      connection.release()
    }
  } finally {
    await database.end()
  }
}

migrate().catch((error: unknown) => {
  console.error('Migratsiya bajarilmadi:', error)
  process.exitCode = 1
})
