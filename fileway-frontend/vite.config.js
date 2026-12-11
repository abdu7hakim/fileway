import dgram from 'node:dgram'
import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function getLanAddress() {
  return new Promise((resolve) => {
    const socket = dgram.createSocket('udp4')
    socket.once('error', () => {
      socket.close()
      resolve('127.0.0.1')
    })
    socket.connect(80, '8.8.8.8', () => {
      const { address } = socket.address()
      socket.close()
      resolve(address)
    })
  })
}

// https://vite.dev/config/
export default defineConfig(async () => {
  const { VITE_FILEWAY_HOST } = process.env
  const lanAddress = VITE_FILEWAY_HOST || await getLanAddress()

  return {
    plugins: [react()],
    define: {
      'import.meta.env.VITE_FILEWAY_LAN_URL': JSON.stringify(
        `http://${lanAddress}:5173`,
      ),
    },
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
        '/uploads': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
        '/socket.io': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          ws: true,
        },
      },
    },
  }
})
