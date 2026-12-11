import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { CreateTaskWorkspaceLayout } from './components/CreateTaskWorkspaceLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { PublicOnlyRoute } from './components/PublicOnlyRoute'
import { AuthProvider } from './context/AuthContext'
import { AuthPage } from './pages/AuthPage'
import { AdminLoginHistoryPage } from './pages/AdminLoginHistoryPage'
import { CreateTaskPage } from './pages/CreateTaskPage'
import { DashboardPage } from './pages/DashboardPage'
import { FeaturesPage } from './pages/FeaturesPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LandingPage } from './pages/LandingPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PhotosPage } from './pages/PhotosPage'
import { ProfilePage } from './pages/ProfilePage'
import { TaskAssistantPage } from './pages/TaskAssistantPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/features" element={<FeaturesPage />} />

            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<AuthPage key="login" mode="login" />} />
              <Route path="/register" element={<AuthPage key="register" mode="register" />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/admin/login-history" element={<AdminLoginHistoryPage />} />
              <Route path="/create-task" element={<CreateTaskWorkspaceLayout />}>
                <Route index element={<CreateTaskPage />} />
                <Route path="photos" element={<PhotosPage />} />
              </Route>
              <Route path="/assistant" element={<TaskAssistantPage />} />
              <Route path="/photos" element={<Navigate to="/create-task/photos" replace />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
