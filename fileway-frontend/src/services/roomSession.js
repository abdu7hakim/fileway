const ROOM_ID_KEY = 'fileway-room-id'
const ROOM_ROLE_KEY = 'fileway-room-role'

export function getRoomSession() {
  const roomId = window.sessionStorage.getItem(ROOM_ID_KEY)
  const role = window.sessionStorage.getItem(ROOM_ROLE_KEY)

  if (!roomId || !['receiver', 'sender'].includes(role)) return null
  return { roomId, role }
}

export function saveRoomSession(role, roomId) {
  window.sessionStorage.setItem(ROOM_ID_KEY, roomId)
  window.sessionStorage.setItem(ROOM_ROLE_KEY, role)
}

export function clearRoomSession() {
  window.sessionStorage.removeItem(ROOM_ID_KEY)
  window.sessionStorage.removeItem(ROOM_ROLE_KEY)
}
