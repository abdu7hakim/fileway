import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoom } from '../services/api.js'
import { getRoomSession, saveRoomSession } from '../services/roomSession.js'

const CODE_REFRESH_INTERVAL_MS = 35 * 1000

function getErrorMessage(error) {
  const serverMessage = error.response?.data?.message
  if (typeof serverMessage === 'string') return serverMessage
  return 'Xona kodini olishda xatolik yuz berdi. Qayta urinib ko‘ring.'
}

export default function useReceiverRoom(enabled) {
  const [roomId, setRoomId] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const isEnabledRef = useRef(false)
  const isRefreshingRef = useRef(false)

  const refresh = useCallback(async () => {
    if (!isEnabledRef.current || isRefreshingRef.current) return false

    const savedSession = getRoomSession()
    const currentRoomId =
      savedSession?.role === 'receiver' ? savedSession.roomId : undefined

    isRefreshingRef.current = true
    setIsLoading(true)
    try {
      const response = await createRoom(currentRoomId)
      const nextRoomId = response.data?.roomId
      const nextCode = response.data?.code

      if (
        typeof nextRoomId !== 'string' ||
        typeof nextCode !== 'string' ||
        !/^\d{4}$/.test(nextCode)
      ) {
        throw new Error('Backend xona ma’lumotlarini noto‘g‘ri qaytardi.')
      }

      if (!isEnabledRef.current) return false
      saveRoomSession('receiver', nextRoomId)
      setRoomId(nextRoomId)
      setCode(nextCode)
      setError('')
      return true
    } catch (requestError) {
      if (isEnabledRef.current) setError(getErrorMessage(requestError))
      return false
    } finally {
      isRefreshingRef.current = false
      if (isEnabledRef.current) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!enabled) {
      isEnabledRef.current = false
      return undefined
    }

    isEnabledRef.current = true
    let timeoutId
    const scheduleRefresh = async () => {
      const refreshed = await refresh()
      if (isEnabledRef.current) {
        timeoutId = window.setTimeout(
          scheduleRefresh,
          refreshed ? CODE_REFRESH_INTERVAL_MS : 5000,
        )
      }
    }

    timeoutId = window.setTimeout(scheduleRefresh, 0)
    return () => {
      isEnabledRef.current = false
      window.clearTimeout(timeoutId)
    }
  }, [enabled, refresh])

  return { roomId, code, error, isLoading, refresh }
}
