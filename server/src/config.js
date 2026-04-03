/**
 * Ortam değişkenleri — ileride genişletilebilir.
 */
export function loadConfig() {
  return {
    port: Number(process.env.PORT) || 3000,
    host: process.env.HOST || '0.0.0.0',
  }
}
