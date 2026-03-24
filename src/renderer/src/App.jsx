import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import PrivateRoute from './components/guards/PrivateRoute'
import AppShell from './components/layout/AppShell'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import MembersPage from './pages/MembersPage'
import AnnouncementsPage from './pages/AnnouncementsPage'
import EventsPage from './pages/EventsPage'
import TasksPage from './pages/TasksPage'
import MessagesPage from './pages/MessagesPage'
import DocumentsPage from './pages/DocumentsPage'
import RoadmapPage from './pages/RoadmapPage'

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route element={<PrivateRoute />}>
            <Route element={<AppShell />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/members" element={<MembersPage />} />
              <Route path="/announcements" element={<AnnouncementsPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/roadmap" element={<RoadmapPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </HashRouter>
  )
}
