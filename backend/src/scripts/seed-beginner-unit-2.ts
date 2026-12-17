import 'dotenv/config'
import type { ResultSetHeader } from 'mysql2'
import { beginnerUnitTwo } from './beginner-unit-2.js'
import { database } from '../database.js'

async function seedUnitTwo() {
  const connection = await database.getConnection()
  try {
    await connection.beginTransaction()
    for (const [index, word] of beginnerUnitTwo.entries()) {
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO words (english, uzbek, russian, level, topic, example_en, example_uz)
         VALUES (?, ?, ?, 'A2', 'elementary unit 2', '', '')
         ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id), russian = ?`,
        [word.english, word.uzbek, word.russian, word.russian],
      )
      await connection.execute(
        `INSERT INTO elementary_unit_words (unit_number, position, word_id)
         VALUES (2, ?, ?) ON DUPLICATE KEY UPDATE word_id = ?`,
        [index + 1, result.insertId, result.insertId],
      )
    }
    await connection.commit()
    console.log(`Elementary 2-unit: ${beginnerUnitTwo.length} ta so‘z tekshirildi.`)
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
    await database.end()
  }
}

seedUnitTwo().catch((error: unknown) => {
  console.error('Elementary 2-unit seed bajarilmadi:', error)
  process.exitCode = 1
})
