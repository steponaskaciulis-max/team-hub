import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { Toaster } from 'react-hot-toast'

export default function AppShell() {
  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ backgroundColor: '#242424' }}>
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Outlet />
      </main>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            fontSize: '13px',
            fontWeight: '600',
            borderRadius: '6px',
            padding: '12px 16px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
            background: '#1c1c1e',
            color: '#ffffff'
          }
        }}
      />
    </div>
  )
}
