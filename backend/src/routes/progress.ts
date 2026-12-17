import { Router } from 'express'
import type { RowDataPacket } from 'mysql2'
import { database } from '../database.js'
import { requireJson, requireUser } from './auth.js'

const knownDays = [1, 3, 7, 14, 30]
const dueToday = 'next_review_at < UTC_DATE() + INTERVAL 1 DAY'
export const progressRouter = Router()

progressRouter.use(requireUser, (_request, response, next) => {
  response.set('Cache-Control', 'no-store')
  next()
})

progressRouter.get('/due', async (_request, response) => {
  const [rows] = await database.execute<RowDataPacket[]>(
    `SELECT w.id, w.english, w.uzbek, w.russian, w.level, w.topic, w.example_en, w.example_uz
     FROM user_word_progress p JOIN words w ON w.id = p.word_id
     WHERE p.user_id = ? AND p.next_review_at <= UTC_TIMESTAMP(3)
     ORDER BY p.next_review_at, p.word_id LIMIT 10`,
    [response.locals.userId],
  )
  response.json({ data: rows })
})

progressRouter.get('/', async (_request, response) => {
  const userId = response.locals.userId
  const [[counts], [recent]] = await Promise.all([
    database.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS practiced, COUNT(CASE WHEN ${dueToday} THEN 1 END) AS due
       FROM user_word_progress WHERE user_id = ? AND attempts > 0`, [userId],
    ),
    database.execute<RowDataPacket[]>(
      `SELECT h.id, w.english, w.uzbek, h.answer,
              DATE_FORMAT(h.practiced_at, '%Y-%m-%dT%H:%i:%s.%fZ') AS practicedAt
       FROM user_practice_history h JOIN words w ON w.id = h.word_id
       WHERE h.user_id = ? ORDER BY h.practiced_at DESC, h.id DESC LIMIT 20`, [userId],
    ),
  ])
  response.json({ ...counts[0], recent })
})

progressRouter.post('/answers', requireJson, async (request, response) => {
  const { wordId, answer, attemptId } = request.body ?? {}
  if (!Number.isInteger(wordId) || wordId < 1 || wordId > 4294967295
    || (answer !== 'known' && answer !== 'repeat')
    || typeof attemptId !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(attemptId)) {
    response.status(400).json({ error: 'Mashq javobi noto‘g‘ri.' })
    return
  }

  const userId = response.locals.userId
  const attempt = Buffer.from(attemptId.replaceAll('-', ''), 'hex')
  const connection = await database.getConnection()
  try {
    await connection.beginTransaction()
    const [words] = await connection.execute<RowDataPacket[]>('SELECT id FROM words WHERE id = ? FOR SHARE', [wordId])
    if (!words.length) {
      await connection.rollback()
      response.status(404).json({ error: 'So‘z topilmadi.' })
      return
    }
    await connection.execute(
      'INSERT INTO user_word_progress (user_id, word_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE attempts = attempts',
      [userId, wordId],
    )
    const [progress] = await connection.execute<Array<RowDataPacket & { known_streak: number }>>(
      'SELECT known_streak FROM user_word_progress WHERE user_id = ? AND word_id = ? FOR UPDATE',
      [userId, wordId],
    )
    await connection.execute(
      `INSERT INTO user_practice_history (user_id, word_id, attempt_id, answer, practiced_at)
       VALUES (?, ?, ?, ?, UTC_TIMESTAMP(3))`, [userId, wordId, attempt, answer],
    )
    const streak = answer === 'known' ? Math.min(progress[0].known_streak + 1, knownDays.length) : 0
    const minutes = streak ? knownDays[streak - 1] * 1440 : 10
    await connection.execute(
      `UPDATE user_word_progress
       SET attempts = attempts + 1, known_streak = ?, last_answer = ?,
           last_practiced_at = UTC_TIMESTAMP(3), next_review_at = TIMESTAMPADD(MINUTE, ?, UTC_TIMESTAMP(3))
       WHERE user_id = ? AND word_id = ?`, [streak, answer, minutes, userId, wordId],
    )
    await connection.commit()
    response.status(204).end()
  } catch (error) {
    await connection.rollback()
    if ((error as { code?: string }).code !== 'ER_DUP_ENTRY') throw error
    const [rows] = await connection.execute<RowDataPacket[]>(
      'SELECT word_id, answer FROM user_practice_history WHERE user_id = ? AND attempt_id = ?', [userId, attempt],
    )
    if (rows[0]?.word_id === wordId && rows[0]?.answer === answer) response.status(204).end()
    else response.status(409).json({ error: 'Bu urinish avval boshqa javob bilan saqlangan.' })
  } finally {
    connection.release()
  }
})
