import axios from 'axios'

export function getBackendBaseUrl() {
  if (typeof window === 'undefined') return ''
  return window.location.origin
}

export const API_BASE_URL = getBackendBaseUrl()

const api = axios.create({
  baseURL: API_BASE_URL,
})

export async function uploadFile(file, onUploadProgress) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post('/api/upload', formData, {
    onUploadProgress: (event) => {
      if (event.total) {
        onUploadProgress?.(Math.round((event.loaded * 100) / event.total))
      }
    },
  })

  return response.data
}

export default api
