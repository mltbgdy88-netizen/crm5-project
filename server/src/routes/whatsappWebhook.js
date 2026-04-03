import { Router } from 'express'
import { appendInboundRecord } from '../services/inboundLog.js'

export function whatsappWebhookRouter() {
  const r = Router()

  r.post('/webhooks/whatsapp', async (req, res, next) => {
    try {
      const body = req.body
      console.log('[webhook whatsapp] body:', JSON.stringify(body, null, 2))
      await appendInboundRecord({
        body,
        headers: req.headers,
      })
      res.status(200).json({ ok: true })
    } catch (err) {
      next(err)
    }
  })

  return r
}
