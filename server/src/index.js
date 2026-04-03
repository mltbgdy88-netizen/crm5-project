import { createApp } from './app.js'
import { loadConfig } from './config.js'

const { port, host } = loadConfig()
const app = createApp()

app.listen(port, host, () => {
  console.log(`Listening on http://${host}:${port}`)
  console.log(`  GET  /health`)
  console.log(`  POST /webhooks/whatsapp`)
})
