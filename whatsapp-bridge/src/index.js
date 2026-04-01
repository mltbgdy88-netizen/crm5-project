'use strict'

const express = require('express')
const qrcode = require('qrcode-terminal')
const { Client, LocalAuth } = require('whatsapp-web.js')

const PORT = Number(process.env.WA_BRIDGE_PORT || 37523)
const TOKEN = process.env.WA_BRIDGE_TOKEN || 'dev-token-crm5'

const app = express()
app.use(express.json())

let oturumHazir = false

const client = new Client({
  authStrategy: new LocalAuth({ dataPath: '.wwebjs_auth' }),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  },
})

client.on('qr', (qr) => {
  console.log('')
  console.log('[whatsapp-bridge] WhatsApp > Bağlı cihazlar ile QR tarayın:')
  console.log('')
  qrcode.generate(qr, { small: true })
})

client.on('ready', () => {
  oturumHazir = true
  console.log('[whatsapp-bridge] Oturum hazır. POST /send kullanılabilir.')
})

client.on('auth_failure', (m) => {
  console.error('[whatsapp-bridge] Kimlik doğrulama hatası:', m)
})

client.on('disconnected', (r) => {
  oturumHazir = false
  console.warn('[whatsapp-bridge] Bağlantı koptu:', r)
})

client.initialize()

function normalizeChatId(to) {
  const d = String(to).replace(/\D/g, '')
  if (!d) throw new Error('Geçersiz telefon numarası')
  let n = d
  if (n.startsWith('0')) n = '90' + n.slice(1)
  if (!n.startsWith('90') && n.length === 10) n = '90' + n
  return `${n}@c.us`
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, ready: oturumHazir })
})

app.post('/send', async (req, res) => {
  const auth = req.headers.authorization || ''
  if (auth !== `Bearer ${TOKEN}`) {
    return res.status(401).json({ ok: false, error: 'Yetkisiz' })
  }
  const { to, message } = req.body || {}
  if (!to || message === undefined || message === null) {
    return res
      .status(400)
      .json({ ok: false, error: 'to ve message alanları gerekli' })
  }
  if (!oturumHazir) {
    return res.status(503).json({ ok: false, error: 'Oturum henüz hazır değil' })
  }
  try {
    const chatId = normalizeChatId(to)
    await client.sendMessage(chatId, String(message))
    return res.json({ ok: true })
  } catch (e) {
    console.error(e)
    return res
      .status(500)
      .json({ ok: false, error: String(e && e.message ? e.message : e) })
  }
})

app.listen(PORT, () => {
  console.log('')
  console.log(
    `[whatsapp-bridge] http://127.0.0.1:${PORT} — POST /send (Authorization: Bearer ${TOKEN})`,
  )
  console.log('')
})
