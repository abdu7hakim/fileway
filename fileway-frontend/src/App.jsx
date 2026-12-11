import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { getRoomSession } from './services/roomSession.js'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import History from './pages/History.jsx'
import Receive from './pages/Receive.jsx'
import Send from './pages/Send.jsx'
import Settings from './pages/Settings.jsx'
import Storage from './pages/Storage.jsx'
import WayDrop from './pages/WayDrop.jsx'

function RoomRoute({ role, children }) {
  const roomSession = getRoomSession()
  if (!roomSession || roomSession.role !== role) {
    return <Navigate to="/dashboard" replace />
  }
  return children
}

function App() {
  return (
    <BrowserRouter>
      <>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route
              path="send"
              element={
                <RoomRoute role="sender">
                  <Send />
                </RoomRoute>
              }
            />
            <Route
              path="receive"
              element={
                <RoomRoute role="receiver">
                  <Receive />
                </RoomRoute>
              }
            />
            <Route path="waydrop" element={<WayDrop />} />
            <Route path="history" element={<History />} />
            <Route path="storage" element={<Storage />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
        <Toaster
          position="top-right"
          toastOptions={{
            success: {
              style: {
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                color: '#065f46',
              },
            },
          }}
        />
      </>
    </BrowserRouter>
  )
}

export default App
