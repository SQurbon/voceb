import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { Router, type CookieOptions, type Request, type RequestHandler } from 'express'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { database } from '../database.js'

const deriveKey = (password: string, salt: string) => new Promise<Buffer>((resolve, reject) => {
  scrypt(password, salt, 64, (error, key) => error ? reject(error) : resolve(key))
})
const cookieName = 'sozla_session'
const sessionAge = 7 * 24 * 60 * 60 * 1000
const cookieOptions: CookieOptions = {
  httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/',
}
const hashToken = (token: string) => createHash('sha256').update(token).digest()
type User = { id: number; email: string }
interface UserRow extends RowDataPacket, User { password_hash: string }

function sessionToken(request: Request) {
  const cookie = request.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))
  const token = cookie?.slice(cookieName.length + 1)
  return token && /^[a-f0-9]{64}$/.test(token) ? token : undefined
}

async function revokeSession(request: Request) {
  const token = sessionToken(request)
  if (token) await database.execute('DELETE FROM user_sessions WHERE token_hash = ?', [hashToken(token)])
}

async function getUser(request: Request): Promise<User | null> {
  const token = sessionToken(request)
  if (!token) return null
  const [rows] = await database.execute<Array<RowDataPacket & User>>(
    `SELECT users.id, users.email FROM user_sessions
     JOIN users ON users.id = user_sessions.user_id
     WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP(3)`,
    [hashToken(token)],
  )
  return rows[0] ?? null
}

export const requireUser: RequestHandler = async (request, response, next) => {
  const user = await getUser(request)
  if (!user) {
    response.status(401).json({ error: 'Avval tizimga kiring.' })
    return
  }
  response.locals.userId = user.id
  next()
}

export const requireJson: RequestHandler = (request, response, next) => {
  if (request.is('application/json')) next()
  else response.status(415).json({ error: 'JSON formatini yuboring.' })
}

export const authRouter = Router()
authRouter.get('/session', async (request, response) => {
  response.set('Cache-Control', 'no-store').json({ user: await getUser(request) })
})

authRouter.post(['/register', '/login'], requireJson, async (request, response) => {
  const register = request.path === '/register'
  const { email, password } = request.body ?? {}
  const address = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || address.length > 254
      || typeof password !== 'string' || password.length < 8 || password.length > 128) {
    response.status(400).json({ error: 'Email manzilini va 8–128 belgili parolni kiriting.' })
    return
  }

  let user: User
  if (register) {
    const salt = randomBytes(16).toString('hex')
    const key = await deriveKey(password, salt)
    try {
      const [result] = await database.execute<ResultSetHeader>(
        'INSERT INTO users (email, password_hash) VALUES (?, ?)', [address, `${salt}:${key.toString('hex')}`],
      )
      user = { id: result.insertId, email: address }
    } catch (error) {
      if ((error as { code?: string }).code !== 'ER_DUP_ENTRY') throw error
      response.status(409).json({ error: 'Bu email bilan hisob mavjud.' })
      return
    }
  } else {
    const [rows] = await database.execute<UserRow[]>('SELECT id, email, password_hash FROM users WHERE email = ?', [address])
    const row = rows[0]
    const [salt, stored] = (row?.password_hash ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`).split(':')
    const key = await deriveKey(password, salt)
    if (!timingSafeEqual(key, Buffer.from(stored, 'hex')) || !row) {
      response.status(401).json({ error: 'Email yoki parol noto‘g‘ri.' })
      return
    }
    user = { id: row.id, email: row.email }
  }

  const token = randomBytes(32).toString('hex')
  await revokeSession(request)
  await database.execute(
    'INSERT INTO user_sessions (token_hash, user_id, expires_at) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 7 DAY))',
    [hashToken(token), user.id],
  )
  response.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionAge })
    .set('Cache-Control', 'no-store').status(register ? 201 : 200).json({ user })
})

authRouter.post('/logout', requireJson, async (request, response) => {
  await revokeSession(request)
  response.clearCookie(cookieName, cookieOptions).status(204).end()
})
