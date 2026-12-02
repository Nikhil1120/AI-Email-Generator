import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Frontend calls the Express API directly via VITE_API_URL (see client/.env.example).
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/AI-Email-Generator/',
})
