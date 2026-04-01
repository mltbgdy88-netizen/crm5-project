import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Geliştirme sunucusu ve derleme ayarları
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
