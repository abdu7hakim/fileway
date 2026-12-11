import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import History from './pages/History.jsx'
import Receive from './pages/Receive.jsx'
import Send from './pages/Send.jsx'
import Settings from './pages/Settings.jsx'
import Storage from './pages/Storage.jsx'
import WayDrop from './pages/WayDrop.jsx'

function App() {
  return (
    <BrowserRouter>
      <>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="send" element={<Send />} />
            <Route path="receive" element={<Receive />} />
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
