import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const LOG_DIR = path.join(__dirname, '..', '..', 'logs')
const LOG_FILE = path.join(LOG_DIR, 'inbound.ndjson')

/**
 * Gelen webhook gövdesini tek satırlık JSON (NDJSON) olarak dosyaya ekler.
 * Tüm dosyayı okuyup yazmaya gerek yok; eşzamanlı isteklerde daha güvenli.
 */
export async function appendInboundRecord({ body, headers }) {
  await fs.mkdir(LOG_DIR, { recursive: true })
  const record = {
    receivedAt: new Date().toISOString(),
    headers: sanitizeHeaders(headers),
    body,
  }
  await fs.appendFile(LOG_FILE, `${JSON.stringify(record)}\n`, 'utf8')
  return record
}

function sanitizeHeaders(headers) {
  const h = headers && typeof headers === 'object' ? { ...headers } : {}
  if (h.authorization) h.authorization = '[redacted]'
  return h
}
