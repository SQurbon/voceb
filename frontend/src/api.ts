export const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
export type Level = '' | (typeof levels)[number]
export type Collection = 'beginner' | 'elementary' | 'intermediate' | 'advanced' | 'ielts'

export interface Word {
  id: number
  english: string
  uzbek: string
  russian: string | null
  level: Exclude<Level, ''>
  topic: string
  example_en: string
  example_uz: string
}

export interface WordPage {
  data: Word[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '')

export async function apiGet<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, { signal, credentials: 'include' })
  if (!response.ok) throw new Error(`API: ${response.status}`)
  return response.json()
}

export function getWords(
  filters: { q?: string; level: Level; topic: string; collection?: Collection; unit?: number; page: number; limit: number },
  signal: AbortSignal,
) {
  const params = new URLSearchParams({ page: String(filters.page), limit: String(filters.limit) })
  if (filters.q?.trim()) params.set('q', filters.q.trim())
  if (filters.level) params.set('level', filters.level)
  if (filters.collection) params.set('collection', filters.collection)
  if (filters.unit) params.set('unit', String(filters.unit))
  if (filters.topic) params.set('topic', filters.topic)
  return apiGet<WordPage>(`/api/words?${params}`, signal)
}

export async function apiPost<T>(path: string, body: object): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    credentials: 'include',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    const result = await response.json().catch(() => null)
    throw new Error(result?.error ?? 'So‘rov bajarilmadi. Yana urinib ko‘ring.')
  }
  return response.status === 204 ? undefined as T : response.json()
}
