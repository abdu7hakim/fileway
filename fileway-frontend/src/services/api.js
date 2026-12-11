import axios from 'axios'

export const API_BASE_URL = 'https://fileway-backend-4yrz.onrender.com'

const api = axios.create({
  baseURL: API_BASE_URL,
})

export function createRoom(roomId) {
  return api.post('/api/room/create', roomId ? { roomId } : {})
}

export function joinRoom(code) {
  return api.post('/api/room/join', { code })
}

export async function uploadFile(file, roomId, onUploadProgress) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post('/api/upload', formData, {
    params: { roomId },
    onUploadProgress: (event) => {
      if (event.total) {
        onUploadProgress?.(Math.round((event.loaded * 100) / event.total))
      }
    },
  })

  return response.data
}

export default api
