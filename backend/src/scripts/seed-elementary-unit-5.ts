import 'dotenv/config'
import type { ResultSetHeader } from 'mysql2'
import { elementaryUnitFive } from './elementary-unit-5.js'
import { database } from '../database.js'

async function seedUnitFive() {
  const connection = await database.getConnection()
  try {
    await connection.beginTransaction()
    for (const [index, word] of elementaryUnitFive.entries()) {
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO words (english, uzbek, russian, level, topic, example_en, example_uz)
         VALUES (?, ?, ?, 'A2', 'elementary unit 5', '', '')
         ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id), russian = ?`,
        [word.english, word.uzbek, word.russian, word.russian],
      )
      await connection.execute(
        `INSERT INTO elementary_unit_words (unit_number, position, word_id)
         VALUES (5, ?, ?) ON DUPLICATE KEY UPDATE word_id = ?`,
        [index + 1, result.insertId, result.insertId],
      )
    }
    await connection.commit()
    console.log(`Elementary 5-unit: ${elementaryUnitFive.length} ta so‘z tekshirildi.`)
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
    await database.end()
  }
}

seedUnitFive().catch((error: unknown) => {
  console.error('Elementary 5-unit seed bajarilmadi:', error)
  process.exitCode = 1
})
