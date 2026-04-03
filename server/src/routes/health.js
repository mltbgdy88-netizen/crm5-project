import { Router } from 'express'

export function healthRouter() {
  const r = Router()
  r.get('/health', (_req, res) => {
    res.status(200).json({ ok: true, service: 'crm-whatsapp-api' })
  })
  return r
}
