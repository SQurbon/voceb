import 'dotenv/config'
import { app } from './app.js'
import { database } from './database.js'

const port = Number(process.env.PORT ?? 3000)

const server = app.listen(port, () => {
  console.log(`So‘zla API http://localhost:${port} manzilida ishga tushdi`)
})

function shutdown() {
  server.close(() => {
    void database.end().then(() => process.exit(0))
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
