import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import { beginnerUnitsHandler, collectionsHandler, topicsHandler, wordsRouter } from './routes/words.js'

import { authRouter } from './routes/auth.js'
import { progressRouter } from './routes/progress.js'

export const app = express()

const frontendOrigin = process.env.FRONTEND_URL ?? 'http://localhost:5173'
app.use(cors({ origin: frontendOrigin, credentials: true }))
app.use('/api', (request, response, next) => {
  const origin = request.headers.origin
  if (request.method === 'POST' && origin && origin !== frontendOrigin) {
    response.status(403).json({ error: 'So‘rov manziliga ruxsat berilmagan.' })
    return
  }
  next()
})
app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'sozla-api' })
})

app.use('/api/auth', authRouter)
app.use('/api/progress', progressRouter)
app.use('/api/words', wordsRouter)
app.get('/api/topics', topicsHandler)
app.get('/api/collections', collectionsHandler)
app.get('/api/collections/elementary/units', beginnerUnitsHandler)

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error('API so‘rovida xatolik:', error)
  response.status(500).json({ error: 'Serverda kutilmagan xatolik yuz berdi' })
}

app.use(errorHandler)
