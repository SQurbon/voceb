import { Router } from 'express'
import type { Request, Response } from 'express'
import type { RowDataPacket } from 'mysql2'
import { database } from '../database.js'

interface WordRow extends RowDataPacket {
  id: number
  english: string
  uzbek: string
  russian: string | null
  level: (typeof levels)[number]
  topic: string
  example_en: string
  example_uz: string
  created_at: Date
}

interface CountRow extends RowDataPacket {
  total: number
}

const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
const collections = {
  beginner: [],
  elementary: ['A1', 'A2'],
  intermediate: ['B1', 'B2'],
  advanced: ['C1', 'C2'],
  ielts: [],
} as const

const beginnerUnitCount = 10
const allowedQueryParameters = new Set(['q', 'level', 'topic', 'collection', 'unit', 'page', 'limit'])
const maximumPageSize = 100

function readString(value: unknown): string | undefined | null {
  if (value === undefined) return undefined
  return typeof value === 'string' ? value.trim() : null
}

function readPositiveInteger(value: unknown, fallback: number): number | null {
  if (value === undefined) return fallback
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null

  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

function escapeLikePattern(value: string): string {
  return `%${value.replace(/[!%_]/g, '!$&')}%`
}

function getFilters(request: Request, response: Response) {
  for (const key of Object.keys(request.query)) {
    if (!allowedQueryParameters.has(key)) {
      response.status(400).json({ error: `Noma’lum parametr: ${key}` })
      return null
    }
  }

  const q = readString(request.query.q)
  const level = readString(request.query.level)
  const topic = readString(request.query.topic)
  const collection = readString(request.query.collection)

  if (q === null || (q && q.length > 100)) {
    response.status(400).json({ error: 'q parametri matn bo‘lishi va 100 belgidan oshmasligi kerak' })
    return null
  }
  if (level === null || (level !== undefined && !levels.some((value) => value === level))) {
    response.status(400).json({ error: 'level A1, A2, B1, B2, C1 yoki C2 bo‘lishi kerak' })
    return null
  }
  if (topic === null || (topic !== undefined && (topic.length === 0 || topic.length > 100))) {
    response.status(400).json({ error: 'topic bo‘sh bo‘lmasligi va 100 belgidan oshmasligi kerak' })
    return null
  }

  if (collection === null || (collection !== undefined && !Object.hasOwn(collections, collection))) {
    response.status(400).json({ error: 'Lug‘at bo‘limi noto‘g‘ri.' })
    return null
  }

  const unit = readPositiveInteger(request.query.unit, 0)
  if (unit === null || unit > beginnerUnitCount || (unit && collection !== 'elementary')) {
    response.status(400).json({ error: 'Elementary uniti 1 dan 10 gacha bo‘lishi kerak.' })
    return null
  }

  const page = readPositiveInteger(request.query.page, 1)
  const limit = readPositiveInteger(request.query.limit, 20)
  if (page === null) {
    response.status(400).json({ error: 'page musbat butun son bo‘lishi kerak' })
    return null
  }
  if (limit === null || limit > maximumPageSize) {
    response.status(400).json({ error: `limit 1 dan ${maximumPageSize} gacha bo‘lishi kerak` })
    return null
  }

  const offset = (page - 1) * limit
  if (!Number.isSafeInteger(offset)) {
    response.status(400).json({ error: 'page va limit juda katta' })
    return null
  }

  return { q: q || undefined, level, topic, collection: collection as keyof typeof collections | undefined, unit, page, limit, offset }
}

export const wordsRouter = Router()

wordsRouter.get('/', async (request, response) => {
  const filters = getFilters(request, response)
  if (!filters) return

  const conditions: string[] = []
  const values: Array<string | number> = []

  if (filters.q) {
    const pattern = escapeLikePattern(filters.q)
    conditions.push("(english LIKE ? ESCAPE '!' OR uzbek LIKE ? ESCAPE '!' OR russian LIKE ? ESCAPE '!')")
    values.push(pattern, pattern, pattern)
  }
  if (filters.level) {
    conditions.push('level = ?')
    values.push(filters.level)
  }
  if (filters.topic) {
    conditions.push('topic = ?')
    values.push(filters.topic)
  }

  if (filters.collection === 'ielts') {
    conditions.push('is_ielts = TRUE')
  } else if (filters.collection) {
    const selectedLevels = collections[filters.collection]
    conditions.push(`level IN (${selectedLevels.map(() => '?').join(', ')})`)
    values.push(...selectedLevels)
  }

  const source = filters.unit ? 'words JOIN elementary_unit_words ON elementary_unit_words.word_id = words.id' : 'words'
  if (filters.unit) {
    conditions.push('unit_number = ?')
    values.push(filters.unit)
  }
  const order = filters.unit ? 'position' : 'id'

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const [countRows, wordRows] = await Promise.all([
    database.execute<CountRow[]>(
      `SELECT COUNT(*) AS total FROM ${source} ${whereClause}`,
      values,
    ),
    database.execute<WordRow[]>(
      `SELECT id, english, uzbek, russian, level, topic, example_en, example_uz, created_at
       FROM ${source} ${whereClause}
       ORDER BY ${order} ASC
       LIMIT ? OFFSET ?`,
      [...values, filters.limit, filters.offset],
    ),
  ])
  const total = countRows[0][0]?.total ?? 0

  response.json({
    data: wordRows[0],
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    },
  })
})

wordsRouter.get('/:id', async (request, response) => {
  const { id } = request.params
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    response.status(400).json({ error: 'id musbat butun son bo‘lishi kerak' })
    return
  }

  const [rows] = await database.execute<WordRow[]>(
    `SELECT id, english, uzbek, russian, level, topic, example_en, example_uz, created_at
     FROM words
     WHERE id = ?`,
    [Number(id)],
  )

  if (!rows[0]) {
    response.status(404).json({ error: 'So‘z topilmadi' })
    return
  }

  response.json({ data: rows[0] })
})


export async function topicsHandler(_request: Request, response: Response) {
  const [rows] = await database.execute<Array<RowDataPacket & { topic: string }>>(
    'SELECT DISTINCT topic FROM words ORDER BY topic',
  )
  response.json({ data: rows.map(({ topic }) => topic) })
}

export async function collectionsHandler(_request: Request, response: Response) {
  const [counts] = await database.execute<Array<CountRow & { level: WordRow['level']; is_ielts: number }>>(
    'SELECT level, is_ielts, COUNT(*) AS total FROM words GROUP BY level, is_ielts',
  )
  const data = Object.entries(collections).map(([id, selectedLevels]) => ({
    id,
    total: counts.reduce((total, row) => {
      const belongs = id === 'ielts' ? row.is_ielts === 1 : selectedLevels.some((level) => level === row.level)
      return belongs ? total + Number(row.total) : total
    }, 0),
  }))
  response.json({ data })
}

export async function beginnerUnitsHandler(_request: Request, response: Response) {
  const [rows] = await database.execute<Array<CountRow & { unit_number: number }>>(
    `SELECT unit_number, COUNT(*) AS total
     FROM elementary_unit_words JOIN words ON words.id = elementary_unit_words.word_id
     WHERE words.level = 'A2'
     GROUP BY unit_number`,
  )
  const totals = new Map(rows.map((row) => [row.unit_number, Number(row.total)]))
  response.json({
    data: Array.from({ length: beginnerUnitCount }, (_, index) => ({
      id: index + 1,
      total: totals.get(index + 1) ?? 0,
    })),
  })
}
