import express from 'express'
import { healthRouter } from './routes/health.js'
import { whatsappWebhookRouter } from './routes/whatsappWebhook.js'

export function createApp() {
  const app = express()

  app.use(express.json({ limit: '1mb' }))

  app.use(healthRouter())
  app.use(whatsappWebhookRouter())

  app.use((err, _req, res, _next) => {
    console.error('[error]', err)
    res.status(500).json({ ok: false, error: 'internal_error' })
  })

  return app
}
